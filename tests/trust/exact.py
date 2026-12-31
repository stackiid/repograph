"""Frozen locations and abstention reasons. A count alone cannot pass."""
from pathlib import Path
import sys,json,hashlib,tempfile,subprocess as sp
from copy import deepcopy
if not __debug__:raise SystemExit("Assertions required")
def identity(x):return (x['language'],x['case'])
def validate(rows,qs,n):
    labels={identity(q):q for q in qs}
    assert len(rows)==len(qs)==len(labels)==n and {identity(r) for r in rows}==set(labels)
    for row in rows:
        q=labels[identity(row)]
        assert row['changed'] is True and sorted(row['actual'])==sorted(row['expected'])==sorted(q['expected'])
        for path,line,col,root,symbol in row['actual']:
            assert (root,symbol)==(q['path'],q['name']) and line>0 and 0<col<=len(q['files'][path].splitlines()[line-1])
        wanted={'javascript':['dynamic-expression','shadowed-binding'],'typescript':['dynamic-expression','shadowed-binding'],'python':['unresolved-symbol']}.get(q['language'],[])
        assert sorted(g[2] for g in row['gaps'])==wanted
        for path,line,_ in row['gaps']:assert 0<line<=len(q['files'][path].splitlines())
if __name__=='__main__':
    raw=sp.check_output([sys.executable,'-B','tests/trust/review_cases.py'])
    assert hashlib.sha256(raw).hexdigest()=='e80cd7dbbe6f249e8de130e0e79a87e7cea068bea7ea51fef55d1b9514c68096'
    with tempfile.TemporaryDirectory() as tmp:
        js=Path(tmp)/'measure.cjs'
        sp.run(['node_modules/.bin/esbuild','tests/trust/review_measure.ts','--bundle','--platform=node','--outfile='+str(js)],check=True)
        for split,n in [('held',120),('reserve',120),('dev',20)]:
            qs=[q for q in json.loads(raw) if q['partition']==split]
            rows=json.loads(sp.check_output(['node',js,split],input=raw))
            validate(rows,qs,n)
            for change in ['changed','duplicate','gap','span','extra','missing']:
                bad=deepcopy(rows)
                if change=='changed':bad[0]['changed']=False
                if change=='duplicate':bad[1]=bad[0]
                if change=='gap':bad[0]['gaps']=[]
                if change=='span':bad[0]['actual'][0][2]+=1
                if change=='extra':bad[0]['actual']*=2
                if change=='missing':bad.pop()
                try:validate(bad,qs,n)
                except AssertionError:continue
                raise ValueError(change)
            print('Exact locations, change, gaps and six corruption controls passed',split,n)
