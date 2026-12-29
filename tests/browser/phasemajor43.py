"""Technology evidence, scoped navigation and local offline coverage."""
from phase01 import ROOT, sync_playwright, expect, upload, axe
from phaseui01 import button
import os
from phasemajor41 import capture
from major43_mixed import suite

def check(b,width):
    phone=width<600
    p=b.new_page(viewport={"width":width,"height":840},has_touch=phone,color_scheme="dark" if phone else "light", reduced_motion="reduce" if phone else "no-preference")
    p.set_default_timeout(10000)
    errors=[]
    p.on("request",lambda r:errors.append(r.url) if r.url.startswith("http") else None)
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto((ROOT/"dist/coverage/index.html").as_uri())
    p.locator('[data-scope="other-tech"]').click()
    expect(p.locator("tbody tr:visible")).to_have_count(30)
    p.get_by_role("textbox",name="Search coverage").fill("tech:swiftui")
    expect(p.locator("tbody tr:visible")).to_contain_text("SwiftUI")
    assert p.evaluate("document.body.scrollWidth<=innerWidth+1")
    axe(p,"extended Coverage "+str(width))
    p.goto((ROOT/"dist/import/index.html").as_uri())
    p.get_by_text("Supported languages and analysis limits",exact=True).click()
    expect(p.locator(".format-guide")).to_contain_text("120 technologies")
    upload(p,{**suite(),"name":"LANGUAGES_70_PLUS_TECHNOLOGIES_120.zip"})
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
        expect(p.locator(".tech-grid .tech-toggle")).to_have_count(120)
        assert p.locator(".ins-dialog > header button").evaluate("""button => {
            const range = document.createRange()
            range.selectNodeContents(button)
            return range.getClientRects().length === 1 && button.scrollWidth <= button.clientWidth + 1
        }""")
        marks=p.locator(".tech-grid .tech-icon svg")
        expect(marks).to_have_count(120)
        assert len(set(marks.evaluate_all("els=>els.map(e=>e.querySelector('path').getAttribute('d'))")))==120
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
        for label,total in [("Libraries",57),("Frameworks",63),("Other languages",30),("Python",40),("JS and TS",50),("API use",120),("Declared only",0),("All",120)]:
            p.locator(".tech-choices").get_by_role("button",name=label,exact=True).click()
            expect(p.locator(".tech-grid .tech-toggle")).to_have_count(total)
        p.get_by_label("Find a technology").fill("absent_package")
        expect(p.locator(".tech-grid .tech-toggle")).to_have_count(0)
        p.get_by_label("Find a technology").fill("")
        axe(p,"all technologies "+str(width))
        capture(p,"all120-technologies"+str(width))
        assert p.locator(".tech-panel").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        p.get_by_label("Find a technology").fill("spring boot")
        p.locator(".tech-toggle").first.click()
        expect(p.locator(".tech-scope")).to_have_count(1)
        capture(p,"web-scope"+str(width))
        axe(p,"technology evidence "+str(width))
        button(p,"Show files on map").click()
        expect(p.get_by_role("dialog",name="Project insights")).to_have_count(0)
        if not phone:
            search=p.get_by_role("searchbox").first
            expect(search).to_have_value('tech:spring-boot scope:"spring-boot"')
            search.fill("lang:java tech:spring-boot evidence:usage")
            expect(p.locator(".react-flow__node-fileNode")).to_have_count(1)
            button(p,"Table View").click()
            button(p,"Inspect spring-boot/Api.java").click()
            expect(p.locator(".tech-file")).to_contain_text("Decorator")
            p.locator(".tech-file button").filter(has_text="Decorator").click()
            expect(p.get_by_role("dialog").last).to_contain_text("selected 2")
            p.keyboard.press("Escape")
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
