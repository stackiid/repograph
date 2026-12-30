from retention import keep_source
"""Real built entry and responsive workspace. Throttle only loopback or intercepted requests."""
import base64
import functools
import os
import threading
from pathlib import Path

from phase01 import ROOT, ThreadingHTTPServer, sync_playwright, expect, repository, upload, axe
from phaseui01 import WIDTHS, button
from phase07 import ReleaseHandler

DATA = (ROOT / "dist/import/index.html").read_bytes()
RELEASE = threading.Event()
SHOTS = os.getenv("RG_IMPORT_SHOTS")


def capture(page, label):
    if SHOTS:
        Path(SHOTS).mkdir(exist_ok=True, parents=True)
        page.screenshot(path=Path(SHOTS, label + ".png"))


class SlowSite(ReleaseHandler):
    def do_GET(self):
        if self.path != "/import/?slow":
            return super().do_GET()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.end_headers()  # No Content-Length or progress probe
        head, payload = DATA.split(b'<script type="module"', 1)
        self.wfile.write(head + b' ' * 5000)
        self.wfile.flush()
        RELEASE.wait(timeout=16)
        self.wfile.write(b'<script type="module"' + payload)


def entry(browser, url):
    p = browser.new_page(color_scheme="dark", reduced_motion="reduce")
    RELEASE.clear()
    p.goto(url + "?slow", wait_until="commit")
    try:
        expect(p.locator("#rg-wait")).to_be_visible(timeout=8000)
        expect(p.locator("#rg-wait")).to_contain_text("Opening Import")
        assert p.locator("progress, #pick-zip").count() == 0
        expect(p.locator("#rg-wait .node-loader")).to_be_visible()
        assert not p.locator("#rg-wait").evaluate("el=>el.getAnimations({subtree:true}).length")
        capture(p, "stream")
    finally:
        RELEASE.set()
    expect(p.locator("#pick-zip")).to_be_visible(timeout=15000)
    expect(p.locator("#rg-start")).to_have_count(0)
    # Reuse the complete local payload and confirm there is no minimum splash wait.
    p.goto(url)
    expect(p.locator("#pick-zip")).to_be_visible()
    expect(p.locator("#rg-wait")).to_have_count(0)
    p.close()
    print("PASS incremental first render with unknown length and delayed payload", flush=True)


def responsive(browser, url, scan, legacy=False):
    for theme in ["light","dark"]:
        p = browser.new_page(reduced_motion="reduce",color_scheme=theme,has_touch=True)
        p.set_default_timeout(7000)
        p.add_init_script("Object.defineProperty(navigator,'connection',{value:undefined})")
        p.goto(url)
        expect(p.locator("#pick-zip")).to_have_attribute("aria-selected","true")
        p.locator("#pick-zip").press("ArrowRight")
        nxt="#pick-github" if legacy else "#pick-snapshot"
        expect(p.locator(nxt)).to_be_focused()
        if legacy:expect(p.locator("#what-leaves")).to_contain_text("260 files")
        else:expect(p.locator("#pick-github,#github-repo-url")).to_have_count(0)
        p.locator(nxt).press("Home")
        for width in WIDTHS:
            p.set_viewport_size(dict(width=width,height=844))
            assert p.evaluate("""()=>{
                const rect=s=>document.querySelector(s).getBoundingClientRect(),
                 card=rect('.source-card'),guide=rect('.method-guide');
                return document.documentElement.scrollWidth<=innerWidth &&
                 rect('.import-drop button').bottom<=innerHeight &&
                 (innerWidth>850 ? guide.left>card.right : guide.top>card.bottom) &&
                 [...document.querySelectorAll('.guide-page li')].filter(e=>e.offsetHeight).length===(innerWidth>850?3:1)
                 && [...document.querySelectorAll('.source-tabs button')].every(e=>e.scrollWidth<=e.clientWidth+1);
            }"""), (theme,width)
        p.set_viewport_size(dict(width=390,height=844))
        for name in (("zip","github","snapshot","saved","demo") if legacy else ("zip","snapshot","saved","demo")):
            p.locator("#pick-"+name).click()
            assert p.get_by_role("tabpanel").count()==1
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
            if scan and theme=="light":
                axe(p, "guided phone "+name)
        button(p,"Next step").click()
        expect(p.locator(".guide-page li:visible")).to_contain_text("src/main.tsx")
        button(p,"Skip guide").click()
        button(p,"Restart guide").click()
        p.get_by_role("button",name="Load Demo Graph").last.click()
        expect(p.locator(".ui-workbar h1")).to_contain_text("telemetry",timeout=15000)
        p.set_viewport_size(dict(width=1440,height=900))
        button(p,"Toggle right inspector panel").click()
        for width in WIDTHS:
            p.set_viewport_size(dict(width=width,height=844))
            expect(p.locator(".editor-sidebar")).to_have_count(int(width>=1024))
            assert p.evaluate("""()=>{
             const box=s=>document.querySelector(s).getBoundingClientRect();
             const map=box('.editor-canvas');
             if([...document.querySelectorAll('.ui-workbar button')].some(b=>{
                const r=b.getBoundingClientRect();return r.bottom>map.top+.5||r.right>innerWidth+.5;
             }))return false;
             if(innerWidth<1024)return true;
             return box('.explorer-content').right < map.left && map.right<box('.editor-inspector').left
              && parseFloat(getComputedStyle(document.querySelector('.editor-canvas')).borderTopLeftRadius)>0;
            }"""), ("panel layout",theme,width)
        p.set_viewport_size(dict(width=1440,height=900))
        files=p.locator("#sidebar-explorer")
        files.press("ArrowDown")
        expect(p.locator("#sidebar-search")).to_be_focused()
        p.locator("#sidebar-search").press("ArrowUp")
        expect(files).to_have_attribute("aria-selected","true")
        p.locator(".explorer-filters summary").click()
        check=p.locator(".explorer-filters").get_by_role("checkbox",name="Static Import")
        check.uncheck()
        expect(check).not_to_be_checked()
        check.check()
        if scan:
            assert p.evaluate("""()=>{
              const e=document.querySelector('.explorer-content [data-scroll]');
              return getComputedStyle(e,'::-webkit-scrollbar').width==='7px' &&
                getComputedStyle(e,'::-webkit-scrollbar-button').display==='none'
            }""")
            axe(p,"separate workspace panes "+theme)
        p.close()
    print("PASS all methods, two themes, 13 widths, phone stacking, activity rail, toolbar and filters",flush=True)


def local(browser,url,scan):
    p=browser.new_page(color_scheme="light",reduced_motion="reduce")
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto(url)
    expect(p.locator(".import-drop")).to_be_visible()
    # Playwright WebKit's offline transport also blocks FileReader on in-memory blobs.
    # Block HTTP(S) at the router in this engine so local file I/O can still run.
    webkit=browser.browser_type.name=="webkit"
    attempts=[]
    def block(route):
        attempts.append(route.request.url)
        route.abort()
    if webkit:
        p.route("http**://**/*",block)
        p.evaluate("""()=>{Object.defineProperty(navigator,'onLine',{value:false,configurable:true});
          window.dispatchEvent(new Event('offline'))}""")
    else:
        p.context.set_offline(True)
    drop=p.locator(".import-drop")
    data=p.evaluate_handle("""encoded=>{
        const dt=new DataTransfer();
        dt.items.add(new File([Uint8Array.from(atob(encoded),x=>x.charCodeAt(0))],"drop.zip",{type:"application/zip"}));
        return dt;
    }""",base64.b64encode(repository(broken=True)["buffer"]).decode())
    drop.dispatch_event("dragover",{"dataTransfer":data})
    expect(drop).to_have_attribute("data-drop","active")
    drop.dispatch_event("drop",{"dataTransfer":data})
    button(p,"Toggle right inspector panel").click()
    expect(p.locator(".analysis-coverage")).to_contain_text("Partial analysis",timeout=18000)
    button(p,"Save").click()
    keep_source(p)
    expect(button(p,"Saved")).to_be_visible()
    p.get_by_role("button",name="More",exact=True).click()
    p.get_by_role("menuitem",name="Import Another",exact=True).click()
    expect(p.locator("#pick-saved")).to_have_attribute("aria-selected","true")
    expect(p.locator("#saved")).to_contain_text("Includes source")
    upload(p,dict(name="bad.zip",mimeType="application/zip",buffer=b"broken"))
    expect(p.get_by_role("alert")).to_be_visible()
    button(p,"Try again").click()
    expect(p.get_by_role("alert")).to_be_visible()
    button(p,"Resume workspace").click()
    expect(p.locator(".ui-workbar h1")).to_have_text("drop")
    p.get_by_role("button",name="More",exact=True).click()
    p.get_by_role("menuitem",name="Import Another",exact=True).click()
    upload(p,dict(name="bad.json",mimeType="application/json",buffer=b"{}"),".json")
    expect(p.get_by_role("alert")).to_be_visible()
    if scan:
        axe(p,"rejected snapshot with recoverable project")
    p.locator("#pick-demo").click()
    button(p,"Try isolated demo").click()
    expect(p.locator(".ui-workbar h1")).to_have_text("pulse-commerce-web")
    p.get_by_role("button",name="More",exact=True).click()
    p.get_by_role("menuitem",name="Import Another",exact=True).click()
    expect(p.locator("#saved")).not_to_contain_text("pulse-commerce-web")
    p.locator("#pick-snapshot").click()
    upload(p,ROOT/"src/test/fixtures/legacy-v1.json",".json")
    button(p,"Toggle right inspector panel").click()
    expect(p.locator(".analysis-coverage")).to_contain_text("Includes source")
    p.get_by_role("button",name="More",exact=True).click()
    p.get_by_role("menuitem",name="Import Another",exact=True).click()
    if webkit:
        p.unroute("http**://**/*",block)
        assert not attempts,attempts
        print("WebKit isolation via blocked HTTP(S) and offline event",flush=True)
    else:
        p.context.set_offline(False)
    p.reload()
    expect(p.locator("#pick-saved")).to_have_attribute("aria-selected","true")
    expect(p.locator("#saved")).to_contain_text("drop")
    assert not errors,errors
    p.close()
    print("PASS offline drop, partial analysis, retry, last healthy map, demo isolation, returning selection",flush=True)


def main():
    from import_network import network
    handler=functools.partial(SlowSite,directory=str(ROOT/"dist"))
    with ThreadingHTTPServer(("127.0.0.1",0),handler) as server,sync_playwright() as play:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url=f"http://127.0.0.1:{server.server_port}/import/"
        for name in os.getenv("RG_IMPORT_ENGINES","chromium").split(","):
            scan=name=="chromium"
            b=getattr(play,name).launch(**({"executable_path":os.getenv("CHROMIUM_BIN")} if scan else {}))
            print("Import checks",name,b.version,flush=True)
            entry(b,url)
            responsive(b,url,scan)
            local(b,url,scan)
            with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(SlowSite,directory=str(ROOT/"node_modules/.rg-legacy"))) as old:
                threading.Thread(target=old.serve_forever,daemon=True).start()
                localurl=f"http://127.0.0.1:{old.server_port}/import/"
                responsive(b,localurl,scan,True)
                network(b,localurl,scan,capture)
                old.shutdown()
            b.close()
        server.shutdown()


if __name__=="__main__":
    main()
