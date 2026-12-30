"""Deterministic D2 fixtures. Run after both production builds. No repository code runs."""
from phasedefeat2 import (openpage, sync_playwright, ROOT, expect, button, archive,
                          key, normalized, ready, get_export, upload)
from benchmark import elapsed, fixture
from incremental_benchmark import revise
from pathlib import Path
import math, time, io, json, os, sys, tempfile, zipfile, statistics

def inventory(kind,n):
    if kind=="chain":
        with zipfile.ZipFile(io.BytesIO(fixture(n)["buffer"])) as z:
            return {k:z.read(k).decode() for k in z.namelist()}
    tree={}
    for i in range(n):
        if kind=="mixed":
            ext=("ts","js","py")[i%3]
            tree[f"src/f{i}.{ext}"]=("def fn():\n    return 1\n" if ext=="py" else
              (f"import './f{i+1}.js';\n" if ext=="ts" and i+1<n else "")+"export const val=1;\n")
            continue
        links=range(1,n) if kind=="fan" and i==0 else ([(i+j)%n for j in (1,2,3)] if kind=="cycle" else [])
        tree[f"src/f{i}.ts"]="".join(f"import './f{k}';\n" for k in links)+"export const val=1;\n"
    return tree

def files(root,tree):
    for key,text in tree.items():
        path=root/key
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(text.encode())

def frames(p):
    p.evaluate("()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok())))")

def loaded(p):
    expect(p.locator("canvas.map-layer[data-ready=true]").first).to_be_attached(timeout=90000)
    frames(p)

def dump(p):
    start=time.perf_counter()
    graph=json.loads(get_export(p,"Download JSON"))
    export=elapsed(start)
    key(p,"Diagnostics")
    times=p.locator("dd[data-ms]").evaluate_all("els=>Object.fromEntries(els.map(e=>[e.dataset.stage,+e.dataset.ms]))")
    p.keyboard.press("Escape")
    return normalized(graph),dict(exportWall=export,**times)

def report(**kw):
    print(json.dumps(kw,separators=(",",":")),flush=True)

def interaction(p):
    data=[]
    for i in range(32):
        path="src/f"+str((389*i+109)%2500)+".ts"
        p.keyboard.press("Control+k")
        field=p.get_by_label("Search commands and files")
        field.wait_for()
        times=field.evaluate("""async (input,path)=>{
          const paint=()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())));
          await paint();
          const start=performance.now();
          Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(input,path);
          input.dispatchEvent(new Event("input",{bubbles:true}));
          await paint();
          const result=document.querySelector(".palette-path");
          if(!result?.textContent.includes(path))throw Error("Missing search page");
          const t=performance.now();
          result.closest("button").click();
          await paint();
          while(!document.querySelector('[aria-label="File breadcrumbs"]')?.textContent.includes(path.split('/')[1])){
            if(performance.now()-t>2000)throw Error("Missing selection");
            await paint()
          }
          return [t-start,performance.now()-t]
        }""",path)
        if i>=2:data.append([round(x,2) for x in times])
        p.wait_for_timeout(80)
    p95=[sorted(col)[math.ceil(.95*len(data))-1] for col in zip(*data)]
    report(interactions=data,p95Search=p95[0],p95Select=p95[1])

def shapes(b,url,only):
    for n in (800,2500):
        for kind in ["chain","fan","disconnected","cycle","mixed"]:
            if only and kind not in only:continue
            tree=inventory(kind,n)
            with tempfile.TemporaryDirectory() as temp:
                root=Path(temp)/"shop"
                files(root,tree)
                ref=None
                for route in ("zip","folder"):
                    p,t=openpage(b,url)
                    p.set_default_timeout(90000)
                    start=time.perf_counter()
                    if route=="zip":upload(p,archive(tree))
                    else:
                        p.locator("#folder-files").set_input_files(str(root))
                        key(p,"Analyze folder")
                    loaded(p)
                    wall=elapsed(start)
                    heap=p.evaluate("performance.memory?.usedJSHeapSize??null")
                    g,times=dump(p)
                    assert len(g["nodes"])==n and not t
                    count=len(g["edges"])
                    report(n=n,kind=kind,route=route,usable=wall,bytes=sum(len(s) for s in tree.values()),
                      edges=count,edgesPerFile=count/n,excluded=len(g["excludedEntries"]),heap=heap,
                      timings=times,parity=ref==g if ref else None)
                    if ref is not None:assert ref==g,[k for k in g if g[k]!=ref[k]]
                    ref=g
                    if route=="folder" and n==2500 and kind=="chain":interaction(p)
                    p.close()

def pairs(b,url):
    initial=fixture(800)
    edited=revise(initial,800)
    leaf="src/f799.ts"
    for run in range(5):
        with tempfile.TemporaryDirectory() as temp:
            root=Path(temp)/"chain"
            tree=inventory("chain",800)
            files(root,tree)
            p,t=openpage(b,url)
            start=time.perf_counter()
            p.locator("#folder-files").set_input_files(str(root))
            key(p,"Analyze folder")
            loaded(p)
            opening=elapsed(start)
            with zipfile.ZipFile(io.BytesIO(edited["buffer"])) as z:
                (root/leaf).write_bytes(z.read(leaf))
            start=time.perf_counter()
            with p.expect_file_chooser() as c:key(p,"Reselect folder")
            c.value.set_files(str(root))
            key(p,"Apply and refresh")
            expect(p.locator(".folder-bar")).to_contain_text("799 reused",timeout=90000)
            loaded(p)
            update=elapsed(start)
            g,warm=dump(p)
            assert len(g["edges"])==799 and len(g["nodes"])==800 and not t
            p.close()
            p,t=openpage(b,url)
            start=time.perf_counter()
            p.locator("#folder-files").set_input_files(str(root))
            key(p,"Analyze folder")
            loaded(p)
            repeat=elapsed(start)
            ref,cold=dump(p)
            assert not t and ref==g
            p.close()
            report(run=run+1,opening=opening,refresh=update,repeat=repeat,warm=warm,cold=cold,
              reused=799,parsed=1,files=800,edges=799,bytes=sum(map(len,tree.values()))+len("\nexport const changed = 1;\n"))

def zipped(b,url):
    from incremental_benchmark import analyze
    initial=fixture(800)
    final=revise(initial,800)
    for i in range(5):
        g,warm=analyze(b,url,final,800,initial)
        g2,cold=analyze(b,url,final,800)
        assert g==g2
        report(run=i+1,zipWarm=warm,zipCold=cold)

if __name__=="__main__":
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
        url=(ROOT/"dist/import/index.html").as_uri()
        report(browser=b.version,viewport=[1440,960],mode="Standard production disk",seed=0)
        if not sys.argv[1:] or "pairs" in sys.argv:pairs(b,url)
        if not sys.argv[1:] or "zip" in sys.argv:zipped(b,url)
        if not sys.argv[1:] or "shapes" in sys.argv:shapes(b,url,sys.argv[2:])
        b.close()
