"""Exercise the same fixtures as the adapter tests through a real ZIP and worker."""
from io import BytesIO
import functools, json, os, threading, time, zipfile
from phase01 import ROOT, ThreadingHTTPServer, sync_playwright, upload, expect, axe
from phaseui01 import button
from phaseui03 import Site

samples = json.loads((ROOT/"src/test/languages/samples.json").read_text(encoding="utf-8"))

def payload(size=0):
    stream=BytesIO()
    with zipfile.ZipFile(stream,"w",zipfile.ZIP_DEFLATED) as archive:
        for language,entry,code,lib,source,symbol,*other in samples:
            files={entry:code,lib:source,**(other[0] if other else {})}
            for name,value in files.items():
                archive.writestr(language+"/"+name,value)
        # Separate directories deliberately reuse the same file and symbol names.
        left=size-len(archive.filelist)
        i=0
        while left>1:
            f="slices/%04d/" % i
            if i%2:
                archive.writestr(f+"boot.sh","source ./shared.sh")
                archive.writestr(f+"shared.sh","compute() { echo ok; }")
            else:
                archive.writestr(f+"main.cpp",'#include "shared.hpp"')
                archive.writestr(f+"shared.hpp","int compute();")
            left-=2
            i+=1
        if left==1:archive.writestr("last.sh","echo ok")
    return dict(name="Polyglot.zip",mimeType="application/zip",buffer=stream.getvalue())


def desktop(p,url):
    p.goto(url)
    coverage=p.get_by_text("Supported languages and analysis limits",exact=True)
    coverage.click()
    expect(p.locator(".format-guide .language-icon")).to_have_count(70)
    field=p.get_by_label("Find a language or extension")
    for ext in (".m",".v",".pl",".cls",".ml",".vsh",".scm"):
        field.fill(ext)
        expect(p.locator(".format-guide .language-icon")).to_have_count(2)
    for name,language in [("VHDL","vhdl"),("BUILD","starlark"),("CMakeLists.txt","cmake"),("D","d"),("Standard ML","sml"),(".rkt","racket")]:
        field.fill(name)
        expect(p.locator(".format-guide .language-icon")).to_have_count(1)
        expect(p.locator(".format-guide .language-icon")).to_have_attribute("data-language",language)
        expect(p.locator(".format-guide .format-filter")).to_have_text("lang:"+language)
    field.fill("")
    styles=p.locator(".format-guide .language-icon").evaluate_all("els=>els.map(el=>el.querySelector('svg')?.dataset.icon||el.textContent)")
    assert len(styles)==len(set(styles))==70
    coverage.click()
    upload(p,payload())
    expect(p.locator(".ui-workbar")).to_be_visible(timeout=60000)
    expect(p.locator(".graph-countdown")).to_have_count(0,timeout=30000)
    button(p,"Table View").click()
    icons=p.locator("table .language-icon")
    expect(icons).to_have_count(140)
    assert set(icons.evaluate_all("els=>els.map(el=>el.dataset.language)"))=={x[0] for x in samples}
    axe(p,"mixed-language table")
    p.get_by_text("File types and connections",exact=False).first.click()
    options=p.locator(".explorer-filters .lang-rows button")
    expect(options).to_have_count(70)
    choice=options.filter(has_text="SQL").first
    choice.click()
    expect(icons).to_have_count(2)
    expect(p.get_by_role("searchbox").first).to_have_value("lang:sql")
    axe(p,"language filters")
    choice.click()
    expect(icons).to_have_count(140)
    button(p,"Export").click()
    button(p,"Export PNG").click()
    expect(button(p,"Download PNG")).to_be_enabled(timeout=30000)
    scene=p.get_by_role("dialog").get_by_role("img").evaluate("async img=>(await fetch(img.src)).text()")
    assert scene.count("<title>")==211, scene.count("<title>")
    assert ">SQL</text>" in scene and ">C++</text>" in scene
    for mark in ["COF","RES","PUR","RKT","RAK","SML","BZL","CMK","GLS","HLS"]:
        assert ">"+mark+"</text>" in scene,mark
    print("PASS mixed archive, 140 language icons, 70 filters, 141 files including go.mod, 70 edges and export scene",flush=True)


def stress(p,url):
    p.goto(url)
    button(p,"Limits and privacy").click()
    field=p.locator("#max-files-limit")
    field.fill("10000")
    field.blur()
    button(p,"Close settings modal").click()
    fixture=payload(10000)
    start=time.perf_counter()
    upload(p,fixture)
    layer=p.locator("canvas.map-layer[data-ready=true]")
    expect(layer).to_have_attribute("data-count","10000",timeout=150000)
    expect(layer).to_have_attribute("data-routes","4999",timeout=30000)
    expect(p.locator(".graph-countdown")).to_have_count(0,timeout=30000)
    count=p.locator("*").count()
    print("PASS 10000 files, 4999 links, DOM elements",count,"seconds",round(time.perf_counter()-start,2),flush=True)
    assert count<5000
    p.get_by_role("searchbox").first.fill("lang:sql")
    expect(p.locator(".react-flow__node-fileNode")).to_have_count(2,timeout=60000)
    print("PASS search on large mixed graph",flush=True)


if __name__=="__main__":
    with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Site,directory=ROOT/"dist")) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url=f"http://127.0.0.1:{server.server_port}/import/"
        b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
        errors=[]
        p=b.new_page(viewport=dict(width=1440,height=900),reduced_motion="reduce",color_scheme="light")
        p.set_default_timeout(30000)
        p.on("pageerror",lambda e:errors.append(str(e)))
        p.on("crash",lambda *_:errors.append("crash"))
        try:
            (stress if os.environ.get("RG_MIXED_STRESS")=="1" else desktop)(p,url)
        except Exception:
            print("Browser errors",errors,p.locator("body").inner_text()[:700],flush=True)
            raise
        if os.environ.get("RG_MIXED_STRESS")!="1":
            phone=b.new_page(viewport=dict(width=320,height=780),has_touch=True,reduced_motion="reduce",color_scheme="dark")
            phone.goto(url)
            phone.get_by_text("Supported languages and analysis limits",exact=True).tap()
            expect(phone.locator(".format-guide .language-icon")).to_have_count(70)
            assert phone.locator(".format-guide").evaluate("el=>el.clientWidth+1>=el.scrollWidth")
            axe(phone,"phone language guide")
            phone.close()
        assert not errors,errors
        b.close()
        server.shutdown()

