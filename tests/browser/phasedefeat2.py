"""Local-only production gates. Native FileList plus controlled permission/latency injection."""
from pathlib import Path
import os, io, zipfile, tempfile, json, re
from phase01 import ROOT, expect, upload, sync_playwright, axe
from phaseui01 import button
from major41_mixed import ready, get_export

TREE={"app.ts":"import {n} from './b';import './missing';export const total=n;",
      "b.ts":"export const n=1;","src/test.ts":"import '../app';"}
def archive(tree):
    buf=io.BytesIO()
    with zipfile.ZipFile(buf,"w",zipfile.ZIP_DEFLATED) as z:
        for key in sorted(tree):z.writestr(key,tree[key])
    return {"name":"shop.zip","mimeType":"application/zip","buffer":buf.getvalue()}

def normalized(g):
    assert not g["sourceContents"]
    for k in ["sourceKind","sourceOriginLabel","id","name","analyzedAt"]:del g[k]
    del g["summary"]["timings"]
    return g

def save_screen(p,name):
    if os.getenv("RG_PROOF"):
        p.screenshot(path=Path(os.environ["RG_PROOF"])/(name+".png"),animations="disabled")

def key(p,name):
    b=button(p,name)
    b.focus()
    p.keyboard.press("Enter")

def jump(p,query):
    p.keyboard.press("Control+k")
    field=p.get_by_label("Search commands and files")
    field.fill(query)
    field.press("Enter")

def guard(p):
    traffic=[]
    p.on("pageerror",lambda e:traffic.append(type(e).__name__))
    p.on("request",lambda r:traffic.append(r.method) if r.url.startswith("http") else None)
    p.route(re.compile("^https?:"),lambda r:r.abort())
    p.set_default_timeout(18000)
    return traffic

def clean(p,traffic):
    assert not traffic,traffic
    assert p.evaluate("()=>![location.href,JSON.stringify(localStorage),JSON.stringify(sessionStorage)].some(x=>x.includes('app.ts')||x.includes('shop'))")
    assert p.evaluate("""()=>new Promise(ok=>{
      const q=indexedDB.open('repograph_local_db');
      q.onsuccess=()=>{const db=q.result;if(!db.objectStoreNames.contains("workspaces"))return ok(true);
        const req=db.transaction("workspaces").objectStore("workspaces").count();
        req.onsuccess=()=>{ok(req.result===0);db.close()}}
      })""")
    p.close()

def openpage(b,url):
    p=b.new_page(viewport=dict(width=1440,height=960),reduced_motion="reduce")
    traffic=guard(p)
    p.goto(url)
    return p,traffic

def file_list(b,url,tree,standard):
    p,t=openpage(b,url)
    upload(p,archive(TREE))
    ready(p)
    ref=normalized(json.loads(get_export(p,"Download JSON")))
    clean(p,t)
    p,t=openpage(b,url)
    p.set_viewport_size(dict(width=360,height=760))
    # Exercise the native file-list fallback through the single entry point.
    p.add_init_script("Object.defineProperty(window, 'showDirectoryPicker', {value:undefined})")
    p.reload()
    with p.expect_file_chooser() as c:key(p,"Open folder")
    c.value.set_files(str(tree))
    button(p,"Analyze folder").wait_for()
    if standard:
        axe(p,"Folder scope")
        save_screen(p,"scope")
    key(p,"Analyze folder")
    ready(p)
    if standard:axe(p,"Folder workspace")
    for w in [360,768,1440]:
        p.set_viewport_size(dict(width=w,height=920))
        p.wait_for_timeout(160)
        assert p.evaluate("document.body.scrollWidth<=innerWidth"),w
    g=json.loads(get_export(p,"Download JSON"))
    assert g["sourceKind"]=="local-folder" and normalized(g)==ref
    jump(p,"app.ts")
    expect(p.get_by_label("File breadcrumbs")).to_contain_text("app.ts")
    jump(p,"/evidence")
    expect(p.get_by_role("dialog",name="Explore graph")).to_contain_text("Analysis coverage")
    p.keyboard.press("Escape")
    key(p,"Neighborhood")
    expect(p.get_by_role("dialog")).to_contain_text("Path length")
    if standard:axe(p,"Neighborhood")
    key(p,"Show neighborhood")
    p.keyboard.press("Escape")
    p.wait_for_timeout(450)
    before=p.locator(".react-flow__viewport").evaluate("e=>e.style.transform")
    with p.expect_file_chooser() as c:key(p,"Reselect folder")
    (tree/"b.ts").write_text("export const n=2;")
    c.value.set_files(str(tree))
    key(p,"Apply and refresh")
    expect(p.locator(".folder-bar")).to_contain_text("1 edited")
    expect(p.get_by_label("File breadcrumbs")).to_contain_text("app.ts")
    p.wait_for_timeout(300)
    assert before==p.locator(".react-flow__viewport").evaluate("e=>e.style.transform")
    jump(p,"/changes")
    expect(p.get_by_role("dialog")).to_contain_text("Reused 2 parser results")
    if standard:
        axe(p,"Review changes")
        save_screen(p,"changes")
    p.keyboard.press("Escape")
    key(p,"Export")
    with p.expect_download() as d:key(p,"Download JSON")
    assert not json.loads(d.value.path().read_bytes())["sourceContents"]
    clean(p,t)
    return ref

MOCK="""()=>{
 window.blocked=false;window.reads=0;window.lag=0;window.edit=1;window.cancelled=false;
 const root={name:"shop",kind:"directory",async queryPermission(){return blocked?"denied":"granted"},
 async *values(){
   reads++;
   const data={...window.tree,"b.ts":"export const n="+edit+";"};
   const entry=(name,path)=>({name,kind:"file",async getFile(){
      if(lag)await new Promise(resolve=>setTimeout(resolve,lag));
      if(window.denied)throw new DOMException("Access denied","NotAllowedError");
      return new File([data[path]],name,{lastModified:101});
   }});
   yield entry("app.ts","app.ts");yield entry("b.ts","b.ts");
   yield {kind:"directory",name:"src",async *values(){yield entry("test.ts","src/test.ts")}};
 }};
 Object.defineProperty(window,"FileSystemObserver",{value:undefined});
 window.showDirectoryPicker=async opts=>{
   if(opts.mode!=="read"||!navigator.userActivation.isActive)throw Error("unauthorized");
   if(cancelled)throw new DOMException("Cancelled","AbortError");
   return root;
 }
}"""

def mocked(b,url,ref):
    p,t=openpage(b,url)
    p.evaluate("tree=>window.tree=tree",TREE)
    p.evaluate(MOCK)
    key(p,"Open folder")
    key(p,"Analyze folder")
    ready(p)
    assert normalized(json.loads(get_export(p,"Download JSON")))==ref
    p.evaluate("edit=2")
    key(p,"Refresh folder")
    expect(p.locator(".folder-bar")).to_contain_text("1 edited")
    key(p,"Changes")
    p.evaluate("cancelled=true")
    key(p,"Reconnect")
    expect(p.locator(".folder-bar")).to_contain_text("canceled")
    p.evaluate("window.denied=true")
    key(p,"Refresh folder")
    expect(p.get_by_role("dialog")).to_contain_text("Last valid map retained")
    p.evaluate("window.denied=false;blocked=true")
    key(p,"Retry refresh")
    expect(p.get_by_role("dialog")).to_contain_text("permission expired")
    key(p,"Close")
    expect(p.locator(".folder-bar")).to_contain_text("Stale")
    assert normalized(json.loads(get_export(p,"Download JSON")))==ref
    p.evaluate("blocked=false;lag=900;edit=3")
    key(p,"Refresh folder")
    button(p.get_by_role("dialog"),"Cancel").wait_for()
    elapsed=p.evaluate("""()=>{let start=performance.now();document.querySelector('[role=dialog] button').click();
      return new Promise(ok=>requestAnimationFrame(()=>ok(performance.now()-start)))}""")
    assert elapsed<1000
    p.evaluate("lag=0;edit=4")
    key(p,"Refresh folder")
    expect(p.locator(".folder-bar")).to_contain_text("1 edited")
    p.wait_for_timeout(1100)
    key(p,"Refresh folder")
    expect(p.locator(".folder-bar")).to_contain_text("0 edited")
    key(p,"Follow changes while open")
    p.evaluate("edit=5")
    expect(p.locator(".folder-bar")).to_contain_text("1 edited",timeout=12000)
    key(p,"Pause")
    count=p.evaluate("reads")
    p.wait_for_timeout(5250)
    assert count==p.evaluate("reads")
    key(p,"Follow changes while open")
    p.evaluate("""()=>{Object.defineProperty(document,"hidden",{value:true});document.dispatchEvent(new Event("visibilitychange"))}""")
    expect(button(p,"Pause")).to_have_count(0)
    print("D2-01/04/06 retained on cancellation, denied subtree and expiry. Cancel acknowledgment ms",round(elapsed,1),"traffic",t)
    clean(p,t)

if __name__=="__main__":
    with sync_playwright() as pw,tempfile.TemporaryDirectory() as tmp:
        b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
        for standard,url in enumerate([ROOT/"private-dist/index.html",ROOT/"dist/import/index.html"]):
            tree=Path(tmp)/"shop"
            for name,body in TREE.items():
                (tree/name).parent.mkdir(parents=True,exist_ok=True)
                (tree/name).write_text(body)
            ref=file_list(b,url.as_uri(),tree,standard)
            mocked(b,url.as_uri(),ref)
        b.close()
        print("PASS D2 direct file list, ZIP and permission simulation on Standard and Private")
