"""Measure the visible SVG wires against actual card bounds and each other."""
from pathlib import Path
import os,io,zipfile
from phase01 import ROOT,sync_playwright,expect,upload,axe
from phaseui01 import button
from major41_mixed import ready
from ui_controls import pick_choice

# Measure paths rather than rendered colors. A line hidden under a card still fails.
AUDIT=r"""() => {
 const nodes=[...document.querySelectorAll(".react-flow__node-fileNode")];
 const boxes=nodes.map(n=>n.getBoundingClientRect());
 const paths=[...document.querySelectorAll(".react-flow__edge-path,.pipe-stem,.folder-branches path")];
 const lanes=new Map(),hits=[],overlaps=[];
 const add=(a,b,id)=>{
   const axis=a[1]===b[1]?0:a[0]===b[0]?1:-1;
   if(axis<0||a[axis]===b[axis])return;
   const k=axis+":"+Math.round(a[1-axis]*100);
   const left=Math.min(a[axis],b[axis]),right=Math.max(a[axis],b[axis]);
   if(!lanes.has(k))lanes.set(k,[]);
   const group=lanes.get(k);
   for(const [lo,hi,other] of group)
      if(Math.min(right,hi)-Math.max(left,lo)>.01)overlaps.push([k,id,other]);
   group.push([left,right,id])
 };
 paths.forEach((e,id)=>{
  const m=e.getScreenCTM();
  // Sample each curve in local coordinates. Calling getPointAtLength on an
  // entire folder layer for every sample walks all earlier branches again.
  let hit=false;
  function check(x,y){
   if(hit)return;
   const u=x*m.a+y*m.c+m.e,v=x*m.b+y*m.d+m.f;
   const k=boxes.findIndex(r=>u>r.left+.15&&u<r.right-.15&&v>r.top+.15&&v<r.bottom-.15);
   if(k>=0){hits.push([id,nodes[k].dataset.id]);hit=true}
  }
  const tokens=e.getAttribute("d").match(/[MLHVQC]|-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/gi);
  let i=0,last=[0,0];
  const point=()=>[+tokens[i++],+tokens[i++]];
  while(i<tokens.length){
   const cmd=tokens[i++]; let end,control;
   if(cmd==="H")end=[+tokens[i++],last[1]];
   else if(cmd==="V")end=[last[0],+tokens[i++]];
   else {if(cmd==="Q")control=point(); if(cmd==="C")i+=4;end=point()}
   if(["H","V","L"].includes(cmd))add(last,end,id);
   if(cmd!=="M"){
    const n=Math.max(1,Math.ceil(Math.abs(last[0]-end[0])+Math.abs(last[1]-end[1])));
    for(let j=0;j<=n&&!hit;j++){
      const t=j/n,s=1-t;
      const at=k=>control?s*s*last[k]+2*t*s*control[k]+t*t*end[k]:s*last[k]+t*end[k];
      check(at(0),at(1));
    }
   }
   last=end
  }
 });
 const captions=[...document.querySelectorAll('.react-flow__edge-textbg')].map(e=>e.getBoundingClientRect());
 const covered=captions.filter(c=>boxes.some(b=>c.left<b.right-.2 && c.right>b.left+.2 && c.top<b.bottom-.2 && c.bottom>b.top+.2));
 return {cards:nodes.length,files:document.querySelectorAll(".react-flow__edge-path").length,paths:paths.length,hits:hits.length,overlap:overlaps.length,captions:covered.length,examples:[hits.slice(0,2),overlaps.slice(0,2)]};
}"""
def fixture(even=True):
    data=io.BytesIO()
    with zipfile.ZipFile(data,"w",zipfile.ZIP_DEFLATED) as z:
        names=["App","main","Sections","Layout","Editor","Boot","Render","Reader","Settings","Link","Router","Routes","List","Store","Dialog","Form","Top","Footer"]
        if even:names.append("Panel")
        for i,name in enumerate(names):
            targets=[(i+j)%len(names) for j in (1,3,5,10)] if i<12 else [0]
            z.writestr("src/"+name+".tsx","".join("import './"+names[k]+"';\n" for k in targets)+"export const f"+str(i)+"=1;")
        for i in range(6):z.writestr("src/assets/icons/Icon"+str(i)+".ts","import '../../App';")
        z.writestr("src/studio/config.ts","import '../main';")
        z.writestr("src/styles/style.css",".node{color:#333}")
        z.writestr("entry.ts","import './src/App';")
    return dict(name="Studio.zip",mimeType="application/zip",buffer=data.getvalue())

def exercise(b,url,baseline=False,scan=True,even=True):
    p=b.new_page(viewport={"width":1460,"height":900},reduced_motion="reduce")
    p.context.set_offline(True)
    p.set_default_timeout(22000)
    errors=[]
    p.on("pageerror", lambda exc:errors.append(str(exc)))
    p.goto(url)
    upload(p,fixture(even))
    ready(p)
    def audit(name):
        p.wait_for_timeout(520)
        result=p.evaluate(AUDIT)
        print(name,result,flush=True)
        assert result["files"]>0
        if not baseline:assert not (result["hits"]+result["overlap"]+result["captions"]),result
        return result
    full=audit("Graph")
    assert full["files"]==(63 if even else 62)
    button(p,"Folders").click()
    button(p,"Expand folder src").press("Enter")
    open_map=audit("Folders")
    assert open_map["files"]==(56 if even else 55)
    assert open_map["paths"]>open_map["files"]
    def drag(name):
        toggle=button(p,"Allow dragging graph nodes")
        toggle.click()
        card=p.locator('.react-flow__node-fileNode[data-id="src/App.tsx"]')
        p.wait_for_timeout(360)
        box=card.bounding_box()
        x,y=box["x"]+box["width"]/2,box["y"]+box["height"]/2
        p.mouse.move(x,y)
        p.mouse.down()
        p.mouse.move(x+17,y+9,steps=5)
        p.mouse.up()
        p.wait_for_timeout(400)
        assert abs(card.bounding_box()["x"]-box["x"])>5
        assert audit(name)["files"]==(full if name=="Moved graph" else open_map)["files"]
        toggle.click()
        button(p,"Reset layout positions").click()
        p.mouse.move(0,0)
        p.wait_for_timeout(360)
    if not baseline:drag("Moved folder view")
    if scan:axe(p,"Refine 5 folder routing")
    button(p,"Expand folder src/studio").press("Enter")
    button(p,"Expand folder src/assets").press("Enter")
    button(p,"Expand folder src/assets/icons").press("Enter")
    nested=audit("Nested")
    assert nested["files"]>open_map["files"]
    button(p,"Collapse folder src/assets").press("Enter")
    audit("Closed branch")
    button(p,"Expand folder src/assets").press("Enter")
    button(p,"Expand folder src/assets/icons").press("Enter")
    assert audit("Reopened")["files"]==nested["files"]
    button(p,"Graph Canvas").click()
    assert audit("Restored")["files"]==full["files"]
    if scan:axe(p,"Refine 5 graph routing")
    if not baseline:drag("Moved graph")
    for mode in ("tree","directory","radial","circular"):
        pick_choice(p.get_by_label("Graph layout algorithm"),mode)
        assert audit(mode)["files"]==full["files"]
    assert not errors, errors
    p.close()

if __name__=="__main__":
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
        exercise(b,(ROOT/"dist/import/index.html").as_uri())
        b.close()
