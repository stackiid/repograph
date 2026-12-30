"""Matched variants for the future independent, consent-based review. No user data."""
import json,sys
from pathlib import Path
def tasks(prefix):
    def one(name,rev,key):return dict(id=name,revisions=rev,answer=key)
    t1={"tsconfig.json":'{"compilerOptions":{"paths":{"@ui":["./ui/index"]}}}',"Screen.tsx":'import {Price} from "@ui";\nexport const Screen=()=> <Price/>',"ui/index.ts":'export {Price} from "./Price"',"ui/Price.tsx":'export const Price=()=> <span>2</span>',"other/Price.tsx":"export const Price=()=>null"}
    t2={"price.ts":'import "./sum"',"sum.ts":'import "./math"',"math.ts":"export {}","A.ts":'import type {B} from "./B"; export type A={b:B}',"B.ts":'import type {A} from "./A"; export type B={a:A}'}
    t3={"rules.ts":"export function net(){return 2}\nexport function gross(){return 4}","api.ts":'export {net as discount} from "./rules"',"caller.ts":'import {discount as adjust} from "./api";\nadjust();\nfunction local(adjust:Function){adjust()}',"total.ts":'import {gross} from "./rules";gross()',"unknown.ts":'import * as rules from "./rules";rules[name]()'}
    t4={"f"+str(i)+".ts":('import "./f'+str(i-1)+'"' if i else 'export {}') for i in range(800)}
    t4["tsconfig.json"]='{"compilerOptions":{"paths":{"@calc":["./f14"]}}}'
    t4["f31.ts"]='import "@calc"'
    t42={**t4,"f29.ts":'import "./next"',"next.ts":"export {}"}
    t43={**t42,"tsconfig.json":t4["tsconfig.json"].replace("f14","f24")}
    t5={"lib/price.ts":"export const price=3","view.ts":'import {price} from "./lib/price";',"src/rate.ts":"export const rate=1","keep.ts":"export const unit=1","db/write.ts":"export {}"}
    t52={**t5,"view.ts":t5["view.ts"]+'\nimport "./db/write"',"core/rate.ts":t5["src/rate.ts"],"keep.ts":"// shifted\n"+t5["keep.ts"]}
    del t52["lib/price.ts"],t52["src/rate.ts"]
    t6={"price.ts":"export const price=(n:number)=>n-1","checkout.ts":'import {price} from "./price";\nexport const checkout=(n:number)=>({subtotal:n,total:price(n)})',"cart.test.ts":'import {checkout} from "./checkout";\nassert(checkout(5).subtotal===5)',"price.test.ts":"assert(2+2===4)"}
    rows=[one("T1",[t1],"Screen.tsx:1 -> ui/index.ts:1 -> ui/Price.tsx. Reject other/Price.tsx."),
          one("T2",[t2,{**t2,"math.ts":'import "./price"'}],"math.ts:1 closes price -> sum -> math -> price. A/B type-only."),
          one("T3",[t3],"rules.net reaches caller.ts:2 via api.discount. Exclude local parameter and gross. Computed unknown.ts is unresolved."),
          one("T4",[t4,t42,t43],"Keep f31.ts. f29 changes from f28 to next. f31 changes from f14 to f24 only in revision 3."),
          one("T5",[t5,t52],"Old view.ts:1 lost price. src/rate moved to core/rate. keep shifts only. Ban view -> db. New violation view.ts:2."),
          one("T6",[t6,{**t6,"price.ts":t6["price.ts"].replace("-1","-2")}],"cart.test.ts through checkout, reject price.test.ts. Assert final total 3 for 5 in revision two, not subtotal alone.")]
    for row in rows:
        row["variant"]=prefix
        row["revisions"]=[{prefix+"/"+p:c for p,c in rev.items()} for rev in row["revisions"]]
    return rows
if __name__=="__main__":
    Path(sys.argv[1]).write_text(json.dumps([t for prefix in ["shop","store","market"] for t in tasks(prefix)],indent=2))
