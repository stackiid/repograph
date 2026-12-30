"""Generate original data and score independent directed pairs and occurrence labels."""
import json,sys,subprocess,tempfile,hashlib
from pathlib import Path
from collections import Counter,defaultdict
from corpus import manifest
from tasks import tasks

def score(data,pred):
    result={}
    for partition in dict.fromkeys(c["partition"] for c in data):
        lang=defaultdict(Counter)
        constructs=defaultdict(Counter)
        misses=[]
        for c,p in zip(data,pred,strict=True):
            if c["partition"]!=partition:continue
            assert p["id"]==c["id"]
            l=c["language"]
            a=p["attempts"][0]
            def add(case,metric,n=1):
                for table in (lang[l],lang["micro"],constructs[l+"/"+case]):table[metric]+=n
            def miss(why,*item):
                misses.append([c["id"],why,*item])
            truth={(v["src"],v["to"]):v for v in c["labels"]}
            actual={(x,y):ev for x,y,ev in a["links"]}
            assert len(truth)==len(c["labels"]) and len(actual)==len(a["links"])
            for pair,row in truth.items():
                case=row["case"]
                if pair not in actual:
                    add(case,"fn")
                    miss("fn",row)
                    if any(s==pair[0] and i==row["span"][0] for s,i,_ in a["unknown"]):add(case,"abstainPositive")
                    continue
                add(case,"tp")
                if not any(ev[:4]==row["span"] and ev[4:6]==[row["role"],row["support"]] for ev in actual[pair]):
                    add(case,"spanOrSupport")
                    miss("spanOrSupport",row,actual[pair])
            for pair in actual.keys()-truth.keys():
                src,to=pair
                lines={v[0] for v in actual[pair]}
                match=next((v for v in c["labels"] if v["src"]==src and v["span"][0] in lines),None)
                add(match["case"] if match else "negative","fp")
                if match:add(match["case"],"wrongTarget")
                miss("fp",src,to)
            for v in c["negative"]:
                src,line,tag=v["src"],v["line"],v["case"]
                add(tag,"negative")
                unknown=[r for s,i,r in a["unknown"] if (s,i)==(src,line)]
                if unknown:add(tag,"abstain")
                else:
                    miss("missing uncertainty",v)
                    add(tag,"unreported")
                if "unsupported-export" in unknown or "dynamic-expression" in unknown:add(tag,"unsupported")
                if tag=="ambiguous" and any(src==s and any(e[0]==line and e[5]=="confirmed" for e in ev) for s,t,ev in a["links"]):
                    add(tag,"forced")
            for s in a["syntax"]:add("parse","syntax");miss("syntax",s)
            expected={tuple(v) for v in c["calls"]}
            found={tuple(v) for v in a["calls"]}
            for m,items in [("symbolTP",expected&found),("symbolFP",found-expected),("symbolFN",expected-found)]:
                add("direct call",m,len(items))
                if m!="symbolTP":
                    for item in items: miss(m,*item)
        def expanded(d):
            for k in ("tp","fp","fn","wrongTarget","spanOrSupport","unsupported","abstain","abstainPositive","forced","syntax","unreported","symbolTP","symbolFP","symbolFN"):
                d[k]+=0
            def ratio(t,b):return t/(t+b) if t+b else None
            return dict(d,precision=ratio(d['tp'],d['fp']),recall=ratio(d['tp'],d['fn']),
                symbolPrecision=ratio(d['symbolTP'],d['symbolFP']),symbolRecall=ratio(d['symbolTP'],d['symbolFN']))
        result[partition]=dict(byLanguage={k:expanded(v) for k,v in lang.items()},byConstruct={k:expanded(v) for k,v in constructs.items()},misses=misses)
    return result
def measure(program,projects):
    return json.loads(subprocess.run(["node",str(program)],input=json.dumps(projects).encode(),capture_output=True,check=True,timeout=160).stdout)
if __name__=="__main__":
    data=manifest()
    digest=hashlib.sha256(json.dumps(data,sort_keys=True,indent=2).encode()).hexdigest()
    assert digest=="cc656ceb27463e2617793b051990f1e939fe2ed9308a5806faff20510392962a"
    with tempfile.TemporaryDirectory() as folder:
        runner=Path(folder)/"run.cjs"
        subprocess.run(["node_modules/.bin/esbuild","tests/trust/measure.ts","--bundle","--platform=node","--outfile="+str(runner)],check=True)
        if len(sys.argv)>2:
            data=[c for c in data if c['partition']==sys.argv[2]]
        assert data, 'Unknown partition'
        ans=score(data,measure(runner,data))
        if len(sys.argv)>1:
            Path(sys.argv[1]).write_text(json.dumps(ans,indent=2))
        for name,s in ans.items():
            print(name,s["byLanguage"]["micro"])
            for lang,m in s["byLanguage"].items():
                assert m["precision"]>=(.98 if lang=="micro" else .95) and m["recall"]>=(.95 if lang=="micro" else .90),lang
                assert not any(m[key] for key in ["forced","syntax","unreported","spanOrSupport"]),lang
