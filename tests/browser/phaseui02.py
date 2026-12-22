"""Exercise shared controls on an isolated gallery, then on the installed app."""
import os
import functools
import threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from phase01 import ROOT, sync_playwright, expect, axe
from phaseui01 import WIDTHS, button, STAGE
from ui_controls import decide, pick_choice

GALLERY = (STAGE / "controls/index.html").as_uri()
class Silent(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def role(p, kind, name):
    return p.get_by_role(kind, name=name, exact=True)


def fits(p):
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    for b in p.get_by_role("group",name="Dependencies").get_by_role("button").all():
        r=b.bounding_box()
        assert r and r["x"]>=0 and r["x"]+r["width"]<=p.viewport_size["width"],r


def check(browser, scheme, scan=True):
    mobile = scheme == "light"
    p = browser.new_page(viewport=dict(width=320 if mobile else 1440,height=880),has_touch=mobile,
                         color_scheme=scheme, reduced_motion="reduce" if mobile else "no-preference")
    p.set_default_timeout(6500)
    errors, network = [], []
    p.on("pageerror",lambda e:errors.append(str(e)[:240]))
    p.on("request",lambda r:network.append(r.url) if r.url.startswith("http") else None)
    p.goto(GALLERY)
    def audit(name):
        if scan:
            p.evaluate("""async () => await Promise.allSettled(document.getAnimations()
                .filter(a=>a.effect.getComputedTiming().endTime < Infinity).map(a=>a.finished))""")
            axe(p, "UI 2 "+scheme+" "+name)
    html = p.locator("html")
    expect(html).to_have_attribute("data-theme",scheme)
    expect(html).to_have_attribute("data-density","comfortable")
    expect(role(p,"heading","Workspace controls")).to_be_visible()
    p.evaluate("document.fonts.ready")
    audit("map")
    for width in WIDTHS:
        p.set_viewport_size(dict(width=width,height=880))
        fits(p)
    p.set_viewport_size(dict(width=320 if mobile else 1440,height=880))
    theme=role(p,"combobox","Theme")
    pick_choice(theme, "dark" if mobile else "light")
    expect(html).to_have_attribute("data-theme","dark" if mobile else "light")
    pick_choice(theme,"system")
    expect(html).to_have_attribute("data-theme",scheme)
    role(p,"checkbox","Compact").check()
    expect(html).to_have_attribute("data-density","compact")
    layout=role(p,"combobox","Graph layout")
    layout.press("ArrowDown")
    options=p.get_by_role("option")
    expect(options).to_have_count(3)
    expect(options.nth(1)).to_have_attribute("aria-disabled","true")
    audit("listbox")
    def active(i):
        expect(layout).to_have_attribute("aria-activedescendant",options.nth(i).get_attribute("id"))
    active(0)
    layout.press("ArrowDown")
    active(2)
    layout.press("ArrowUp")
    active(0)
    layout.press("End")
    active(2)
    layout.press("Home")
    active(0)
    layout.press("c")
    active(2)
    layout.press("Escape")
    expect(options).to_have_count(0)
    expect(layout).to_be_focused()
    expect(layout).to_have_attribute("data-selected","flow")
    layout.press("Enter")
    p.get_by_role("heading",name="Workspace controls").click()
    expect(options).to_have_count(0)
    if mobile:
        layout.tap()
        options.last.tap()
    else:
        layout.press("End")
        layout.press("Enter")
    expect(layout).to_have_attribute("data-selected","circle")
    layout.press("Space")
    layout.press("Tab")
    expect(options).to_have_count(0)
    labels=role(p,"switch","File names")
    slider=role(p,"slider","Label size")
    labels.press("Space")
    expect(slider).to_be_disabled()
    labels.press("Space")
    slider.press("ArrowRight")
    expect(slider).to_have_value("14")
    button(p,"Next file").click()
    expect(button(p,"useCart.ts")).to_have_attribute("aria-pressed","true")
    reset=button(p,"Reset graph")
    if not mobile:
        reset.hover()
        expect(p.get_by_role("tooltip")).to_contain_text("starting layout")
        p.keyboard.press("Escape")
        expect(p.get_by_role("tooltip")).to_have_count(0)
        button(p,"Files").focus()
        p.keyboard.press("Tab")
        expect(reset).to_be_focused()
        expect(p.get_by_role("tooltip")).to_be_visible()
        p.keyboard.press("Escape")
    reset.press("Enter")
    expect(slider).to_have_value("13")
    trigger=button(p,"Files")
    if mobile:
        trigger.tap()
    else:
        trigger.press("Enter")
    close=button(p,"Close")
    expect(close).to_be_focused()
    if mobile:
        assert p.evaluate("document.getAnimations().filter(a=>a.playState==='running').length===0")
    folder=role(p,"treeitem","src")
    folder.press("ArrowRight")
    folder.press("ArrowRight")
    expect(role(p,"treeitem","main.tsx")).to_be_focused()
    audit("drawer")
    p.keyboard.press("End")
    expect(role(p,"treeitem","tax.ts")).to_be_focused()
    p.keyboard.press("Tab")
    expect(close).to_be_focused()
    close.press("Escape")
    expect(p.get_by_role("dialog")).to_have_count(0)
    if not mobile:
        expect(trigger).to_be_focused()
    role(p,"tab","Graph").press("ArrowRight")
    expect(role(p,"tab","Import")).to_have_attribute("aria-selected","true")
    button(p,"Check settings").click()
    field=role(p,"textbox","Project name")
    expect(field).to_be_focused()
    expect(field).to_have_attribute("aria-invalid","true")
    expect(p.get_by_role("alert")).to_have_attribute("id",field.get_attribute("aria-describedby"))
    audit("error")
    field.fill("Example")
    number=role(p,"spinbutton","Maximum files")
    number.fill("0")
    button(p,"Check settings").click()
    expect(number).to_have_attribute("aria-invalid","true")
    number.fill("200")
    role(p,"radio","All files").check()
    role(p,"textbox","Notes").fill("Local only")
    button(p,"Check settings").click()
    expect(p.get_by_text("Settings checked.",exact=False)).to_be_visible()
    p.locator("input[type=file]").set_input_files(dict(name="bad.txt",mimeType="text/plain",buffer=b""))
    expect(p.get_by_role("alert")).to_contain_text("Choose a ZIP")
    role(p,"group","Archive").evaluate("""node=>{
        const dt=new DataTransfer();dt.items.add(new File(['foo'],'local.zip'));
        for(const type of ['dragover','drop'])node.dispatchEvent(new DragEvent(type,{bubbles:true,dataTransfer:dt}));
    }""")
    expect(p.get_by_text("local.zip",exact=True)).to_be_visible()
    role(p,"tab","Import").press("End")
    expect(p.get_by_role("progressbar")).to_have_attribute("value","4")
    expect(button(p,"Analyzing sample")).to_be_disabled()
    audit("pending")
    search=role(p,"searchbox","Find a file")
    search.fill("never.ts")
    expect(p.get_by_text("No matching files.")).to_be_visible()
    search.fill("tax")
    expect(p.get_by_role("row")).to_have_count(2)
    menu=button(p,"Show state")
    menu.press("ArrowDown")
    expect(role(p,"menuitem","Loading")).to_be_focused()
    p.keyboard.press("ArrowDown")
    expect(role(p,"menuitem","Error")).to_be_focused()
    p.keyboard.press("Enter")
    expect(p.get_by_role("alert")).to_contain_text("interrupted")
    for choice, words in (("Conflict","Another tab"),("Offline","Local analysis"),("Partial","size limit"),("Cancelled","Analysis cancelled")):
        menu.press("Enter")
        role(p,"menuitem",choice).click()
        expect(p.get_by_text(words,exact=False)).to_be_visible()
    menu.press("Enter")
    p.keyboard.press("End")
    p.keyboard.press("Enter")
    expect(p.get_by_role("progressbar")).to_have_attribute("value","6")
    remove=button(p,"Remove sample")
    remove.press("Enter")
    expect(button(p,"Cancel")).to_be_focused()
    audit("confirmation")
    assert "storefront" in decide(p,False,"Remove sample project")
    expect(remove).to_be_focused()
    if mobile:
        remove.tap()
        p.get_by_role("alertdialog").get_by_role("button",name="Remove sample").tap()
    else:
        remove.press("Enter")
        decide(p,True,"Remove sample project")
    expect(button(p,"Restore sample")).to_be_visible()
    button(p,"Restore sample").click()
    expect(p.get_by_role("row")).to_have_count(7)
    role(p,"link","Keyboard guide").click()
    p.locator("summary").press("Enter")
    expect(p.locator("details")).to_have_attribute("open","")
    assert not network and not errors,(network,errors)
    if scan:
        p.emulate_media(forced_colors="active")
        assert p.evaluate("matchMedia('(forced-colors:active)').matches")
        role(p,"tab","Feedback").press("Home")
        layout.press("End")
        expect(options.last).to_have_css("outline-style","solid")
        layout.press("Escape")
        role(p,"checkbox","Compact").uncheck()
        p.emulate_media(forced_colors="none")
    p.goto(APP)
    assert network == [APP],network
    network.clear()
    button(p,"Limits and privacy").press("Enter")
    theme=role(p,"combobox","Color theme")
    theme.press("End")
    theme.press("Escape")
    expect(p.get_by_role("dialog")).to_be_visible()
    button(p,"Clear Local Data").press("Enter")
    decide(p,False,"Clear local data")
    expect(button(p,"Clear Local Data")).to_be_focused()
    button(p,"Close settings modal").click()
    for name,kind in [("Choose ZIP file",".zip"),("Choose snapshot",".repograph")]:
        p.locator("#pick-zip" if kind==".zip" else "#pick-snapshot").click()
        with p.expect_file_chooser() as event:
            button(p,name).click()
        assert kind in event.value.element.get_attribute("accept")
        event.value.set_files([])
    button(p,"Try isolated demo").click()
    expect(button(p,"Insights")).to_be_visible()
    if mobile:
        button(p,"Open file tree drawer").tap()
        expect(p.get_by_role("dialog")).to_be_visible()
        button(p,"Close").tap()
    else:
        pick_choice(role(p,"combobox","Graph layout algorithm"),"circular")
        button(p,"Open command palette").press("Enter")
        query=role(p,"textbox","Search commands and files")
        query.fill("/import")
        query.press("Enter")
        assert "pulse-commerce-web" in decide(p,False,"Return to import")
        expect(button(p,"Export")).to_be_visible()
    assert not network and not errors,(network,errors)
    print("PASS",browser.browser_type.name,browser.version,scheme,"shared controls, gallery and production",flush=True)
    p.close()


if __name__=="__main__":
    handler=functools.partial(Silent,directory=ROOT/"dist")
    with ThreadingHTTPServer(("127.0.0.1",0),handler) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        APP=f"http://127.0.0.1:{server.server_port}/import/index.html"
        engines=os.environ.get("RG_CONTROL_ENGINES","chromium").split(",")
        for name in engines:
            browser=getattr(pw,name).launch(executable_path=os.getenv("CHROMIUM_BIN") if name=="chromium" else None)
            for scheme in ("dark","light"):
                check(browser,scheme,name=="chromium")
            browser.close()
        server.shutdown()
