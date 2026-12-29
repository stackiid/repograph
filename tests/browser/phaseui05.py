"""Exercise the production editor, real work feedback and keyboard/touch parity."""
import functools
import io
import os
import threading
import zipfile
from pathlib import Path
from phase01 import ROOT, Handler, ThreadingHTTPServer, sync_playwright, upload, expect, axe
from phaseui01 import button
from ui_controls import pick_choice

def capture(p,name):
    if folder:=os.getenv("RG_EDITOR_SHOTS"):
        Path(folder).mkdir(parents=True,exist_ok=True)
        p.screenshot(path=Path(folder,name+".png"))

def open_demo(p,url):
    p.goto(url)
    button(p,"Try isolated demo").click()
    expect(p.locator(".react-flow__node-fileNode").first).to_be_visible(timeout=16000)
    expect(p.locator(".project-meta")).to_contain_text("Demo · Not saved")

def trace(p,activate,scan=False):
    app=p.locator('.tree-entry[data-file="src/App.tsx"]')
    activate(app)
    if p.locator(".pocket-dock").is_visible():
        expect(p.get_by_role("dialog")).to_have_count(0)
        expect(button(p,"Inspect")).to_have_attribute("data-ready","true")
        activate(button(p,"Inspect"))
    pane=p.get_by_role("region",name="Used by",exact=True)
    expect(pane).to_contain_text("src/main.tsx")
    expect(p.get_by_role("region",name="Uses",exact=True)).to_contain_text("TopNav.tsx")
    line=button(p,"Open src/main.tsx line 3 · import")
    activate(line)
    source=p.get_by_role("dialog",name="Read-only source preview for src/main.tsx")
    expect(source.locator('[aria-current="location"]')).to_contain_text('import { App } from "./App"')
    if scan:
        axe(p,"workspace line three")
    p.keyboard.press("Escape")
    expect(source).to_have_count(0)
    expect(pane).to_be_visible()
    if activate.__name__=="enter":
        expect(line).to_be_focused()

def enter(locator):
    locator.press("Enter")

def desktop(browser,url,scan):
    p=browser.new_page(viewport={"width":1536,"height":900},color_scheme="light",reduced_motion="reduce")
    p.set_default_timeout(8000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    open_demo(p,url)
    expect(p.locator(".editor-inspector")).to_be_hidden()
    expect(p.locator(".editor-sidebar")).to_be_visible()
    divider=p.get_by_role("separator",name="Explorer width")
    divider.press("ArrowRight")
    expect(divider).to_have_attribute("aria-valuenow","352")
    if scan:axe(p,"keyboard divider")
    capture(p,"divider")
    divider.press("Enter")
    expect(divider).to_have_attribute("aria-valuenow","340")
    box=divider.bounding_box()
    x=box["x"]+box["width"]/2
    p.mouse.move(x,300)
    p.mouse.down()
    p.mouse.move(x+55,300,steps=4)
    p.mouse.up()
    expect(divider).to_have_attribute("aria-valuenow","395")
    expect(p.locator(".editor-sidebar")).to_have_css("width","395px")
    open_demo(p,url)
    expect(divider).to_have_attribute("aria-valuenow","395")
    assert p.evaluate("""()=>Object.keys(JSON.parse(localStorage.repograph_preferences_v1).panes).sort().join(",")==="explorer,left,right" """)
    for w,wide in [(995,True),(970,False),(1010,False),(1024,True),(1440,True)]:
        p.set_viewport_size({"width":w,"height":900})
        expect(p.locator(".editor-shell")).to_have_attribute("data-wide",str(wide).lower())
    button(p,"More").click()
    p.get_by_role("menuitem",name="Reset pane layout").click()
    expect(divider).to_have_attribute("aria-valuenow","340")
    folder=p.locator('.tree-entry[data-hint="src/components"]')
    child=p.locator('.tree-entry[data-hint="src/components/layout"]')
    assert child.bounding_box()["x"]>folder.bounding_box()["x"]+10
    folder.press("ArrowLeft")
    expect(child).to_have_count(0)
    folder.press("ArrowRight")
    folder.press("ArrowRight")
    expect(child).to_be_focused()
    child.press("ArrowLeft")
    child.press("ArrowLeft")
    expect(folder).to_be_focused()
    app=p.locator('[data-file="src/App.tsx"]')
    app.hover()
    expect(p.locator(".trace-summary")).to_contain_text("Used by 1")
    expect(p.locator(".editor-inspector")).to_be_hidden()
    p.mouse.move(1,1)
    expect(p.locator(".trace-summary")).to_have_count(0)
    app.focus()
    expect(p.locator(".trace-summary")).to_contain_text("Uses 4")
    trace(p,enter,scan)
    expect(p.locator(".tree-line[data-selected=true]")).to_contain_text("App.tsx")
    if scan:axe(p,"selected neighborhood and evidence")
    right=p.get_by_role("separator",name="Inspector width")
    right.press("ArrowLeft")
    expect(right).to_have_attribute("aria-valuenow","340")
    right.press("Enter")
    card=p.locator('.react-flow__node-fileNode[data-id="src/App.tsx"]')
    initial=card.evaluate("el=>el.offsetHeight")
    button(p,"Fit view").click()
    expect(p.locator(".overview-zoom")).to_be_visible()
    assert card.evaluate("el=>el.offsetHeight")==initial
    button(p,"Zoom in").click()
    camera=p.locator(".react-flow__viewport")
    before=camera.evaluate("el=>el.style.transform")
    button(p,"Table View").click()
    expect(p.get_by_role("table")).to_be_visible()
    expect(p.locator(".surface-graph")).to_have_css("opacity","0")
    button(p,"Source").click()
    expect(p.locator(".source-pane")).to_contain_text("src/App.tsx")
    expect(p.locator(".surface-graph")).to_have_css("opacity","0")
    if scan:axe(p,"inline source")
    capture(p,"source")
    button(p,"Graph Canvas").click()
    assert camera.evaluate("el=>el.style.transform")==before
    button(p,"Full screen graph").click()
    expect(p.locator(".ui-workbar")).to_be_hidden()
    p.keyboard.press("Escape")
    expect(p.locator(".ui-workbar")).to_be_visible()
    trace(p,lambda x:x.click())
    capture(p,"selected")
    button(p,"Open evidence for src/main.tsx to src/App.tsx").click()
    expect(p.get_by_label("Relationship evidence inspector")).to_contain_text("confirmed")
    q=p.get_by_role("searchbox").first
    button(p,"Collapse folders").click()
    q.fill("App.tsx")
    expect(app).to_be_visible()
    q.fill("nothing.matches.this.path")
    expect(button(p,"Reset Active Filters")).to_be_visible()
    button(p,"Toggle left explorer sidebar").click()
    button(p,"Toggle left explorer sidebar").click()
    expect(q).to_have_value("nothing.matches.this.path")
    button(p,"Reset Active Filters").click()
    expect(app).to_be_visible()
    assert not errors,errors
    p.close()
    print("PASS pane resize, persistence, fold, hover, keyboard, mouse, source, viewport, evidence, filters",flush=True)

def mobile(browser,url,scan):
    p=browser.new_page(viewport=dict(width=320,height=790),has_touch=True,color_scheme="dark",reduced_motion="reduce")
    p.set_default_timeout(8500)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    open_demo(p,url)
    for width,height in [(320,790),(390,844),(740,360),(820,930),(360,820)]:
        p.set_viewport_size(dict(width=width,height=height))
        assert p.evaluate("""()=>{
         const rect=q=>document.querySelector(q).getBoundingClientRect();
         return document.documentElement.scrollWidth<=innerWidth &&
           rect('.surface-strip').bottom<=rect('.react-flow').top+.5 &&
           rect('.react-flow').height>80 && rect('.pocket-dock').bottom<=innerHeight+.5 &&
           [...document.querySelectorAll('.pocket-dock>button')].every(b=>b.offsetHeight>=44)
        }"""),(width,height)
    if scan:axe(p,"phone graph and dock")
    capture(p,"phone")
    button(p,"Map tools").tap()
    p.get_by_role("menuitem",name="Fit visible graph").tap()
    button(p,"Search").tap()
    field=p.get_by_role("searchbox",name="Search project")
    pick_choice(p.get_by_label("Search mode"),"filename")
    field.fill("App")
    p.go_back()
    expect(p.get_by_role("dialog")).to_have_count(0)
    expect(p.locator(".editor-shell")).to_be_visible()
    button(p,"Search").tap()
    expect(field).to_have_value("App")
    expect(p.get_by_label("Search mode")).to_contain_text("Filenames")
    button(p,"Close").tap()
    expect(p.get_by_role("dialog")).to_have_count(0)
    button(p,"Open file tree drawer").tap()
    if scan:axe(p,"indented touch tree")
    capture(p,"folders")
    trace(p,lambda x:x.tap())
    expect(p.get_by_role("dialog")).to_have_count(1)
    if scan:axe(p,"touch inspector")
    capture(p,"inspector")
    button(p,"Close").tap()
    expect(p.get_by_role("dialog")).to_have_count(0)
    button(p,"Source").tap()
    expect(p.locator(".source-pane")).to_contain_text("App.tsx")
    expect(p.locator(".surface-graph")).to_have_css("opacity","0")
    if scan:axe(p,"phone inline source")
    capture(p,"phone-source")
    assert not errors,errors
    p.close()
    print("PASS touch trace and return, portrait, landscape, search continuity and browser Back",flush=True)

def uncommon(browser,url,scan):
    p=browser.new_page(viewport=dict(width=1280,height=800),reduced_motion="reduce")
    p.goto(url)
    raw=io.BytesIO()
    long="src/"+"/".join(["deep-folder"]*8)+"/"+"sample"*12+".ts"
    with zipfile.ZipFile(raw,"w") as z:
        z.writestr(long,"export const a=1")
        z.writestr("isolated.ts","")
    upload(p,dict(name="long.zip",mimeType="application/zip",buffer=raw.getvalue()))
    item=p.locator('[data-file="'+long+'"]')
    item.click()
    expect(p.get_by_role("region",name="Used by")).to_contain_text("No direct local dependents")
    assert item.evaluate("e=>e.getBoundingClientRect().width>55")
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
    if scan:axe(p,"deep tree and disconnected file")
    p.close()

def motion(browser,url):
    p=browser.new_page(viewport=dict(width=1440,height=860),color_scheme="dark",reduced_motion="no-preference")
    open_demo(p,url)
    p.evaluate("""()=>{
      window.effects=[];
      const original=Element.prototype.animate;
      Element.prototype.animate=function(...args){
        const a=original.apply(this,args);
        effects.push([this.className,a.effect.getTiming().duration,a.effect.getKeyframes().at(-1).opacity]);
        return a;
      };
      document.addEventListener('transitionrun',e=>{if(e.target.matches('.pane-space'))effects.push(['pane',e.propertyName])})
    }""")
    button(p,"Toggle left explorer sidebar").click()
    expect(p.locator(".editor-sidebar")).to_be_hidden()
    button(p,"Toggle left explorer sidebar").click()
    expect(p.locator(".editor-sidebar")).to_be_visible()
    button(p,"Export").click()
    expect(p.get_by_role("dialog")).to_be_visible()
    button(p,"Close export modal").click()
    expect(p.get_by_role("dialog")).to_have_count(0)
    expect(button(p,"Export")).to_be_focused()
    p.set_viewport_size(dict(width=390,height=844))
    button(p,"Open file tree drawer").click()
    button(p,"Close").click()
    expect(p.get_by_role("dialog")).to_have_count(0)
    log=p.evaluate("effects")
    assert ["pane","width"] in log,log
    for css in ["ui-drawer","rg-export-dialog"]:
        assert all(any(css in entry[0] and entry[1]==duration for entry in log) for duration in [160,200]), log
    p.emulate_media(reduced_motion="reduce")
    p.evaluate("window.effects=[]")
    button(p,"Open file tree drawer").click()
    button(p,"Close").click()
    expect(p.get_by_role("dialog")).to_have_count(0)
    assert not p.evaluate("effects"),p.evaluate("effects")
    p.close()
    print("PASS panel transitions, modal and drawer entrance, exit and reduced motion",flush=True)

def delayed_navigation(browser,url):
    p=browser.new_page(viewport=dict(width=1280,height=800),reduced_motion="no-preference")
    p.goto(url.removesuffix("import/"))
    held=[]
    p.route("**/import/",lambda r:held.append(r))
    link=p.get_by_role("link",name="Reveal my code map")
    # Read the page in the same task sequence. Playwright locators otherwise
    # wait for navigation to finish while our route intentionally holds it.
    result=link.evaluate("""a=>new Promise(resolve=>{
      const panel=document.getElementById('opening-import');
      const timer=setTimeout(()=>resolve('no progress'),4500);
      new MutationObserver((changes,obs)=>{
        if(panel.hidden)return;
        obs.disconnect();
        clearTimeout(timer);
        const icon=panel.querySelector('.node-loader');
        resolve(!!icon && icon.offsetWidth>0 && icon.getAnimations({subtree:true}).length>0);
      }).observe(panel,{attributes:true});
      a.click();
    })""")
    # The loader now commits before the browser dispatches the outgoing request.
    for _ in range(100):
        if held:break
        p.wait_for_timeout(10)
    assert result is True and len(held)==1,(result,len(held))
    if folder:=os.getenv("RG_EDITOR_SHOTS"):
        import base64
        Path(folder).mkdir(parents=True,exist_ok=True)
        session=p.context.new_cdp_session(p)
        shot=session.send("Page.captureScreenshot",{"format":"png"})
        Path(folder,"opening.png").write_bytes(base64.b64decode(shot["data"]))
    indicator=p.locator("#opening-import .node-loader")
    held[0].continue_()
    expect(p.locator("#pick-zip")).to_be_visible()
    expect(p.locator("#rg-wait")).to_be_hidden()
    p.go_back()
    expect(indicator).to_be_hidden()
    p.close()
    print("PASS pending Home to Import navigation and return",flush=True)

def main():
    with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=str(ROOT/"dist"))) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url=f"http://127.0.0.1:{server.server_port}/import/"
        for name in os.getenv("RG_EDITOR_ENGINES","chromium").split(","):
            scan=name=="chromium"
            b=getattr(pw,name).launch(**({"executable_path":os.getenv("CHROMIUM_BIN")} if scan else {}))
            print("Editor checks",name,b.version,flush=True)
            if scan:delayed_navigation(b,url)
            desktop(b,url,scan)
            mobile(b,url,scan)
            uncommon(b,url,scan)
            motion(b,url)
            b.close()
        server.shutdown()

if __name__=="__main__":
    main()
