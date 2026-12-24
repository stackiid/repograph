"""Check real streamed documents, moving graph geometry and export scopes."""
import functools
import os
from pathlib import Path
import threading

from phase01 import ROOT, Handler, ThreadingHTTPServer, sync_playwright, expect, axe
from phaseui01 import WIDTHS, button
from phaseui05 import open_demo

RELEASE = threading.Event()


class Stream(Handler):
    def do_GET(self):
        if self.path not in ("/?stream", "/guide/?stream"):
            return super().do_GET()
        file = "guide/index.html" if "guide" in self.path else "index.html"
        head, body = (ROOT / "dist" / file).read_bytes().rsplit(b"</script><style>", 1)
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.end_headers()
        self.wfile.write(head + b"</script>" + b" " * 5000)
        self.wfile.flush()
        RELEASE.wait(timeout=12)
        self.wfile.write(b"<style>" + body)


def shot(p, name):
    if folder := os.getenv("RG_REVIEW_SHOTS"):
        Path(folder).mkdir(exist_ok=True, parents=True)
        p.screenshot(path=Path(folder, name + ".png"))


def loading(browser, url):
    for path, theme in [("", "dark"), ("guide/", "light")]:
        p = browser.new_page(color_scheme=theme)
        RELEASE.clear()
        try:
            p.goto(url + path + "?stream", wait_until="commit")
            cover = p.locator("#site-boot")
            expect(cover).to_be_visible()
            assert cover.evaluate("e=>e.offsetWidth===innerWidth && e.offsetHeight===innerHeight")
            assert p.locator("main").count() == 0
            assert cover.evaluate("e=>e.getAnimations({subtree:true}).length > 0")
            shot(p,"stream-"+theme)
        finally:
            RELEASE.set()
        expect(p.locator("main")).to_be_visible()
        expect(cover).to_have_count(0)
        p.close()
    print("PASS first paint on streamed Home and Guide before fonts and content",flush=True)


def graph(p, scan):
    files = p.locator(".react-flow__node-fileNode")
    pulses = p.locator(".rg-signal")
    expect(pulses).to_have_count(22)
    expect(p.locator(".react-flow__attribution")).to_have_count(0)
    assert p.locator(".rg-signal[data-cycle]").count() >= 2
    assert pulses.evaluate_all("""els => els.every(e=>{
      const arrow=e.closest('.react-flow__edge').querySelector('.react-flow__edge-path');
      return e.getAttribute('d')===arrow.getAttribute('d') && arrow.getAttribute('marker-end') &&
        getComputedStyle(e).pointerEvents==='none';
    })""")
    def offset():
        return pulses.first.evaluate("e=>getComputedStyle(e).strokeDashoffset")
    first = offset()
    p.wait_for_function("v=>getComputedStyle(document.querySelector('.rg-signal')).strokeDashoffset!==v",arg=first,timeout=5000)
    wand = button(p,"Replay file creation")
    wand.focus()
    p.keyboard.press("Enter")
    expect(button(p,"Stop graph replay")).to_be_visible()
    p.wait_for_function("""()=>{const els=[...document.querySelectorAll('.react-flow__node-fileNode')];
      const count=els.filter(e=>Number(getComputedStyle(e).opacity)>.6).length;
      return count>0 && count<els.length;}""")
    shot(p, "replay")
    p.keyboard.press("Escape")
    expect(wand).to_be_visible()
    assert files.evaluate_all("els=>els.every(e=>getComputedStyle(e).opacity==='1')")
    wand.click()
    expect(wand).to_be_visible(timeout=11000)
    expect(files).to_have_count(19)
    card=p.locator('.react-flow__node-fileNode[data-id="src/main.tsx"]')
    neighbor=p.locator('.react-flow__node-fileNode[data-id="src/App.tsx"]')
    toggle=button(p,"Allow dragging graph nodes")
    expect(toggle).to_have_attribute("aria-pressed","false")
    toggle.click()
    p.wait_for_timeout(360)
    a,b=card.bounding_box(),neighbor.bounding_box()
    original=card.evaluate("e=>e.style.transform")
    x,y=a["x"]+a["width"]/2,a["y"]+a["height"]/2
    p.mouse.move(x,y)
    p.mouse.down()
    p.mouse.move(x+112,y-94,steps=8)
    p.wait_for_timeout(200)
    assert card.bounding_box()["x"]>a["x"]+50
    assert neighbor.bounding_box()["x"]>b["x"]+1
    expect(p.locator(".trace-summary")).to_contain_text("main.tsx")
    shot(p, "drag")
    p.mouse.up()
    p.wait_for_timeout(420)
    assert abs(neighbor.bounding_box()["x"]-b["x"])<1
    assert card.bounding_box()["x"]>a["x"]+50
    toggle.click()
    button(p,"Reset layout positions").click()
    p.mouse.move(0,0)
    p.wait_for_timeout(400)
    assert card.evaluate("e=>e.style.transform")==original,(original,card.evaluate("e=>e.style.transform"),a,card.bounding_box())
    if scan: axe(p,"animated map and wand")
    p.emulate_media(reduced_motion="reduce")
    expect(pulses).to_have_count(0)
    expect(wand).to_be_disabled()
    expect(files).to_have_count(19)
    p.emulate_media(reduced_motion="no-preference")
    expect(wand).to_be_enabled()
    print("PASS directional pulses, cycle, wand, Escape, completion, drag, spring, reset and reduced motion",flush=True)


def review(p,scan):
    def inspect(label):
        # Sample the settled palette, after the dialog and panel fades.
        dlg.evaluate("""async el=>{await new Promise(r=>requestAnimationFrame(r));
            await Promise.allSettled(el.getAnimations({subtree:true})
            .filter(a=>Number.isFinite(a.effect.getTiming().iterations)).map(a=>a.finished))}""")
        axe(p,label)
    click = lambda name: button(p,name).click()
    close = lambda: p.keyboard.press("Escape")
    dlg=p.get_by_role("dialog")
    click("Insights")
    expect(button(dlg,"Overview")).to_be_focused()
    expect(dlg).to_contain_text("Files worth reviewing")
    if scan: inspect("insights overview")
    shot(p,"overview")
    click("Trace impact")
    expect(dlg).to_contain_text("Transitive dependents")
    for label in ["Symbols","Calls & flow"]:
        button(dlg,label).click()
        expect(button(dlg,label)).to_have_attribute("aria-pressed","true")
        if scan: inspect(label+" in review")
    click("Risk map")
    expect(dlg.get_by_label("Filter risk map")).to_be_visible()
    close()
    click("Insights")
    button(dlg,"Cycles").click()
    expect(dlg).to_contain_text("Exact closed path")
    close()
    p.locator('.tree-entry[data-file="src/App.tsx"]').click()
    click("Export")
    click("Export PNG")
    expect(button(dlg,"Entire")).to_have_attribute("aria-pressed","true")
    expect(dlg).to_contain_text("19 files · 22 links")
    expect(dlg.get_by_role("combobox",name="Resolution")).to_have_attribute("data-selected","8192")
    click("Selected part")
    expect(dlg).to_contain_text("6 files · 5 links")
    check=dlg.get_by_role("checkbox",name="src/App.tsx",exact=True)
    expect(check).to_be_checked()
    check.uncheck()
    expect(dlg).to_contain_text("5 files · 0 links")
    click("Clear")
    expect(button(dlg,"Download PNG")).to_be_disabled()
    shot(p,"empty")
    query=dlg.get_by_role("searchbox",name="Find PNG files")
    query.fill("main.tsx")
    dlg.get_by_role("checkbox",name="src/main.tsx").check()
    query.fill("")
    expect(dlg).to_contain_text("1 file · 0 links")
    click("File + neighbors")
    expect(button(dlg,"Download PNG")).to_be_enabled()
    image=dlg.get_by_role("img")
    def svg():
        return image.evaluate("async el=>(await fetch(el.src)).text()")
    raw=svg()
    assert "Selected part" in raw and "6 / 19" in raw and "5 / 22" in raw
    assert "cartEngine.ts" not in raw and "import { App }" not in raw
    if scan: inspect("selected files in PNG")
    shot(p, "selected")
    click("Entire")
    expect(button(dlg,"Download PNG")).to_be_enabled()
    assert "Entire project" in svg()
    click("Selected part")
    expect(dlg).to_contain_text("6 files · 5 links")
    for width in WIDTHS:
        p.set_viewport_size(dict(width=width,height=780))
        assert dlg.evaluate("""el=>[el,el.querySelector('.rg-png-panel'),el.querySelector('.png-options')]
          .every(e=>e.scrollWidth<=e.clientWidth+1)"""),width
    p.set_viewport_size(dict(width=390,height=844))
    if scan: inspect("phone PNG selection")
    shot(p, "phone")
    close()
    close()
    p.set_viewport_size(dict(width=1440,height=900))
    click("Export")
    click("Export PNG")
    expect(button(dlg,"Entire")).to_have_attribute("aria-pressed","true")
    close()
    close()
    print("PASS review paths, 13 PNG widths, custom selection, removal, empty state, privacy and reset",flush=True)


def motion_setting(browser,url):
    p=browser.new_page(has_touch=True,viewport=dict(width=390,height=844))
    p.goto(url)
    button(p,"Limits and privacy").click()
    switch=p.get_by_role("checkbox",name="Reduce motion",exact=True)
    expect(switch).not_to_be_checked()
    switch.check()
    p.reload()
    expect(p.locator("html")).to_have_attribute("data-motion","reduced")
    button(p,"Try isolated demo").tap()
    expect(button(p,"Replay file creation")).to_be_disabled()
    expect(p.locator(".rg-signal")).to_have_count(0)
    p.close()
    print("PASS touch preference starts off and persists after reload",flush=True)


def main():
    with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Stream,directory=str(ROOT/"dist"))) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url=f"http://127.0.0.1:{server.server_port}/"
        for name in os.getenv("RG_REVIEW_ENGINES","chromium").split(","):
            scan=name=="chromium"
            b=getattr(pw,name).launch(**({"executable_path":os.getenv("CHROMIUM_BIN")} if scan else {}))
            print("Review checks",name,b.version,flush=True)
            loading(b,url)
            p=b.new_page(viewport=dict(width=1440,height=900),color_scheme="dark",reduced_motion="no-preference")
            p.set_default_timeout(9000)
            errors=[]
            p.on("pageerror",lambda e:errors.append(str(e)))
            open_demo(p,url+"import/")
            p.wait_for_timeout(500)
            graph(p,scan)
            review(p,scan)
            assert not errors,errors
            p.close()
            motion_setting(b,url+"import/")
            b.close()
        server.shutdown()

if __name__=="__main__":
    main()
