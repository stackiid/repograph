"""Read complete original benchmark output. Fail closed on incomplete repeats."""
import json, sys
from pathlib import Path

def score(paths):
    assert len(paths)==3
    results=[]
    for i,path in enumerate(paths):
        rows=[json.loads(line) for line in Path(path).read_text().splitlines() if line.startswith("{")]
        kinds=["chain","fan","disconnected","cycle","mixed"] if i==0 else ["chain"]
        assert [(r["n"],r["kind"],r["route"]) for r in rows if "kind" in r]==[(n,k,t) for n in (800,2500) for k in kinds for t in ("zip","folder")]
        assert all(r["parity"] is True for r in rows if r.get("route")=="folder")
        data,=[r["interactions"] for r in rows if "interactions" in r]
        assert len(data)==30 and all(len(p)==2 and all(t>0 for t in p) for p in data)
        a,b=[sorted(c)[28] for c in zip(*data)]
        results.append(dict(series=i+1, search=a,selection=b,passed=a<300 and b<200))
    return results
if __name__=="__main__":
    result=score(sys.argv[1:])
    print(json.dumps(result))
    assert all(x["passed"] for x in result)
