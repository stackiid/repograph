"""Technology evidence, scoped navigation and local offline coverage."""
from phase01 import ROOT, sync_playwright, expect, upload, axe
from phaseui01 import button
from phaseui03 import check_reference
from io import BytesIO
import json, os, zipfile
from pathlib import Path

examples=json.loads((ROOT/"src/test/languages/pythonTechnologies.json").read_text(encoding="utf8"))
def suite(include_languages=False):
    f=BytesIO()
    with zipfile.ZipFile(f,"w",zipfile.ZIP_DEFLATED) as z:
        z.writestr("suite/service/requirements.txt","\n".join(t["dependency"] for t in examples))
        for t in examples:z.writestr("suite/service/ex_"+t["id"]+".py",t["source"])
        z.writestr("suite/tools/pyproject.toml",'[project]\ndependencies=["pandas>=2"]')
        z.writestr("suite/tools/data.py","import pandas as pd\ndf=pd.DataFrame()\n")
        if include_languages:
            from phasemajor2 import payload
            with zipfile.ZipFile(BytesIO(payload()["buffer"])) as src:
                for n in src.namelist():z.writestr("suite/"+n,src.read(n))
    return dict(name="Studio.zip",mimeType="application/zip",buffer=f.getvalue())

def capture(p,key):
    if os.getenv("RG_CAPTURE_DIR"):p.screenshot(path=Path(os.getenv("RG_CAPTURE_DIR"))/(key+".png"))

def check(b,width):
    phone=width<600
    p=b.new_page(viewport={"width":width,"height":840},has_touch=phone,color_scheme="dark" if phone else "light", reduced_motion="reduce" if phone else "no-preference")
    p.set_default_timeout(10000)
    errors=[]
    p.on("request",lambda r:errors.append(r.url) if r.url.startswith("http") else None)
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto((ROOT/"dist/coverage/index.html").as_uri())
    check_reference(p)
    tab=p.locator('[data-scope="py-frameworks"]')
    tab.click()
    expect(p.locator("tbody tr:visible")).to_have_count(20)
    assert p.evaluate("document.body.scrollWidth<=innerWidth+1")
    capture(p,"coverage"+str(width))
    axe(p,"technology coverage "+str(width))
    p.goto((ROOT/"dist/import/index.html").as_uri())
    upload(p,suite())
    expect(p.locator(".ui-workbar")).to_be_visible(timeout=30000)
    expect(p.locator(".graph-countdown")).to_have_count(0,timeout=20000)
    if phone and not button(p,"Insights").first.is_visible():button(p,"More").first.click()
    try:
        button(p,"Insights").first.click()
        toggle=button(p,"Technologies").first
        if phone: toggle.tap()
        else:
            toggle.focus()
            p.keyboard.press("Enter")
        expect(p.locator(".tech-grid .tech-toggle")).to_have_count(40)
        marks=p.locator(".tech-grid .tech-icon svg")
        expect(marks).to_have_count(40)
        assert len(set(marks.evaluate_all("els=>els.map(e=>e.querySelector('path').getAttribute('d'))")))==40
        for size in (16,20,24):
            assert marks.evaluate_all("""(icons,sz)=>icons.every(icon=>{
                const clone=icon.cloneNode(true)
                clone.style.cssText='position:fixed;left:0;top:0;width:'+sz+'px;height:'+sz+'px'
                document.body.append(clone)
                const r=clone.getBoundingClientRect()
                const b=clone.getBBox()
                clone.remove()
                return r.width===sz && r.height===sz && b.width>0 && b.height>0
            })""",size)
        for label,total in [("Libraries",20),("Frameworks",20),("API use",40),("Declared only",0),("All",40)]:
            p.locator(".tech-choices").get_by_role("button",name=label,exact=True).click()
            expect(p.locator(".tech-grid .tech-toggle")).to_have_count(total)
        p.get_by_label("Find a technology").fill("absent_package")
        expect(p.locator(".tech-grid .tech-toggle")).to_have_count(0)
        p.get_by_label("Find a technology").fill("")
        capture(p,"technology"+str(width))
        assert p.locator(".tech-panel").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        p.get_by_label("Find a technology").fill("pandas")
        p.locator(".tech-toggle").first.click()
        expect(p.locator(".tech-scope")).to_have_count(2)
        capture(p,"scope"+str(width))
        axe(p,"technology evidence "+str(width))
        p.get_by_label("Find a technology").fill("FastAPI")
        p.locator(".tech-toggle").first.click()
        button(p,"Show files on map").click()
        expect(p.get_by_role("dialog",name="Project insights")).to_have_count(0)
        if not phone:
            search=p.get_by_role("searchbox").first
            expect(search).to_have_value('tech:fastapi scope:"service"')
            search.fill("lang:python tech:fastapi evidence:usage")
            expect(p.locator(".react-flow__node-fileNode")).to_have_count(1)
            button(p,"Table View").click()
            button(p,"Inspect service/ex_fastapi.py").click()
            expect(p.locator(".tech-file")).to_contain_text("Decorator")
            p.locator(".tech-file button").filter(has_text="Decorator").click()
            expect(p.get_by_role("dialog").last).to_contain_text("selected 3")
            p.keyboard.press("Escape")
            button(p,"Export").click()
            button(p,"Export PNG").click()
            expect(button(p,"Download PNG")).to_be_enabled(timeout=30000)
            svg=p.get_by_role("dialog").get_by_role("img").evaluate("async img=>(await fetch(img.src)).text()")
            assert "Python technologies" in svg
        assert not errors,errors
        print("PASS technology controls, evidence and offline journey",width,flush=True)
    except Exception:
        print(errors,p.locator("body").inner_text()[-1250:])
        capture(p,"failure"+str(width))
        raise
    p.close()

if __name__=="__main__":
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN"))
        for width in [1360,360]:check(b,width)
        b.close()
