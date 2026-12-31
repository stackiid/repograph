"""Offline score calculator for this frozen build. Run without -O."""
from pathlib import Path
import sys,json,hashlib,copy
import csv
root=Path(sys.argv[1] if len(sys.argv)>1 else Path(__file__).resolve().parent).resolve()
if not __debug__:raise SystemExit('Assertions required')
def read(name):return json.loads((root/name).read_text())
weights=dict(P01=8,P02=6,P03=6,P04=5,W01=5,W02=5,W03=5,W04=5,W05=5,R01=6,R02=5,R03=4,R04=3,R05=2,U01=5,U02=4,U03=3,U04=3,C01=3,C02=4,C03=4,C04=4)
rubric=read('rubric.json')
assert weights=={k:v[0] for k,v in rubric['rows'].items()} and sum(weights.values())==100
outside={'R05','U01','U03','U04','C01','C02','C03','C04'}
def count(states):
 if set(states)!=set(weights) or not set(states.values())<=set(['PASS','FAIL','UNVERIFIED']):raise ValueError("Invalid assignments")
 p,f,u=[sum(weights[k] for k in weights if states[k]==s) for s in ['PASS','FAIL','UNVERIFIED']]
 assert p+f+u==100
 return dict(verified=p,failed=f,unverified=u,ceiling=p+u)
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def check(ok,what):
 if not ok:raise ValueError(what)
def verify(rows):
 ident=read('identity.json');seal=read('receipts.json')
 expected=set(weights)|set(rubric['gates'])
 check(len(rows)==len(expected)==40 and {r['id'] for r in rows}==expected==set(seal),'IDs')
 check(read("study/outcome.json")['attempts']==0,'Original data changed')
 for r in rows:
    k=r['id']; proof=seal[k]
    check(set(r)==set(proof['record']) and all(str(v).strip() for v in r.values()),k+' incomplete')
    check(r['points']==weights.get(k,0) and type(r['points']) is int,k+' changed weights')
    check(r['build']==ident['archiveSHA256']['Source'] and r['date']==ident['date'] and r['environment']==ident['os']+' '+ident['arch'],k+' mismatched build')
    check(r['rubric']==rubric['version'] and r['expected']==(rubric["rows"][k][1] if k in weights else rubric["gates"][k]),k+' criteria')
    check(r["standard"]==ident["archiveSHA256"]["Standard"] and r["private"]==ident["archiveSHA256"]["Private"] and r["fixtures"]==digest(root/"queries.json")=="e80cd7dbbe6f249e8de130e0e79a87e7cea068bea7ea51fef55d1b9514c68096",k+" identity")
    check(r['state'] in ('PASS','FAIL','UNVERIFIED') and r==proof['record'],k+' no matching receipt')
    check(not(k in outside and r['state']=='PASS'),k+' independent proof missing')
    check(r['evidence'] and set(r['evidence'])==set(proof['files']),k+' missing receipt')
    for name,h in proof['files'].items():
        p=(root/name).resolve()
        check(root in p.parents and p.is_file() and p.stat().st_size and digest(p)==h,k+' changed evidence '+name)
    if r['state']=='PASS':
        check(len(r['runs'])>0,k+' no runs')
        for ref in r['runs']:
            folder,name=ref.split('/')
            check(name+' 0' in (root/folder/'exits').read_text().splitlines(),ref+' exit missing or failed')
 return count({r['id']:r['state'] for r in rows if r['id'] in weights})
def tests():
 def sample(fail,pending):
    return tuple(count({k:'FAIL' if k in fail else 'UNVERIFIED' if k in pending else 'PASS' for k in weights}).values())
 assert sample(['U02'],outside)==(68,4,28,96)
 assert sample([],outside)==(72,0,28,100)
 assert sample([],outside-{'U01','U03','R05'})==(82,0,18,100)
 assert sample([],{'R05'})==(98,0,2,100)
 assert sample([],set())==(100,0,0,100)
 rows=read('scorecard.json')
 for field,value in [('id','other'),('points',77),('build','other'),('actual',''),('evidence',[]),('test','skipped'),('runs',['absent/check']),('environment','fake'),('state','other')]:
    bad=copy.deepcopy(rows);bad[0][field]=value
    try:verify(bad)
    except ValueError:pass
    else:raise ValueError(field)
 bad=copy.deepcopy(rows)
 next(r for r in bad if r['id']=='C03')['state']='PASS'
 for test in (bad,rows[1:],rows[1:]+[rows[1]]):
    try:verify(test)
    except ValueError:pass
    else:raise ValueError("unearned credit")
 print("PASS five hypothetical scenarios and invalid matrix rejection")
if __name__=='__main__':

 rows=read('scorecard.json')
 result=verify(rows)
 tests()
 print(json.dumps(result))
 out=Path(sys.argv[2]) if len(sys.argv)>2 else Path.cwd()/'calculated'
 out.mkdir(exist_ok=True,parents=True)
 (out/'totals.json').write_text(json.dumps(result,indent=2)+'\n')
 for name,group in [('scorecard',weights),('gates',rubric['gates'])]:
    with (out/(name+'.csv')).open('w',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=list(rows[0]))
        writer.writeheader()
        for row in rows:
            if row['id'] in group:writer.writerow({k:' | '.join(v) if type(v)==list else v for k,v in row.items()})
