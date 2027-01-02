"""Crawl the built site. Verify public isolation, intercepted delivery and real app handoff."""
import functools
import io
import os
from pathlib import Path
import shutil
import tempfile
import threading
from urllib.parse import urlsplit, urldefrag
import zipfile

from phase01 import ROOT, ThreadingHTTPServer, sync_playwright, upload, expect, axe
from phase07 import ReleaseHandler
from contact_delivery import contact
from phaseui01 import WIDTHS, button

PAGES = ["", "guide/", "coverage/", "how-it-works/", "story/", "about/", "contact/",
         "terms/", "permissions/", "privacy/", "unknown/old/path"]


class Site(ReleaseHandler):
    def send_error(self, code, *args):
        if code != 404:
            return super().send_error(code, *args)
        data = Path(self.directory, "404.html").read_bytes()
        self.send_response(code)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


def public(browser, url, scan):
    seen = set()
    ids = {}
    titles = set()
    external = set()
    for mode in ["light", "dark"]:
        p = browser.new_page(color_scheme=mode, reduced_motion="reduce")
        p.set_default_timeout(6000)
        errors, calls = [], []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.on("request", lambda req: calls.append(req.url) if req.url.startswith("http") else None)
        p.add_init_script("""
         window.reads=[];
         for(const key of ['open','databases','deleteDatabase']){
          if(indexedDB[key])indexedDB[key]=()=>{ window.reads.push(key);throw Error(key) };
         }
         const get=Storage.prototype.getItem;
         Storage.prototype.getItem=function(key){
          if(key!=='repograph_preferences_v1')window.reads.push(key);
          return get.call(this,key);
         }""")
        for route in PAGES:
            calls.clear()
            full = url + route
            r = p.goto(full)
            assert r.status == (404 if route == PAGES[-1] else 200)
            expect(p.locator("html")).to_have_attribute("data-theme", mode)
            expect(p.locator("h1")).to_have_count(1)
            if route == PAGES[-1]:
                assert p.evaluate("document.baseURI")==url
                assert p.locator(".skip").evaluate("a=>a.href")==full+"#main"
                assert p.locator("main .cta").evaluate("a=>a.href")==url
                assert p.locator("main .quiet").evaluate("a=>a.href")==url+"import/"
                p.locator(".skip").press("Enter")
                expect(p.locator("#main")).to_be_focused()
                assert p.url==full
            expect(p.locator("#theme-control svg:visible")).to_have_count(1)
            p.evaluate("document.fonts.ready")
            if mode == "light":
                titles.add(p.title())
                ids[full] = set(p.locator("[id]").evaluate_all("nodes=>nodes.map(n=>n.id)"))
                for link in p.locator("a").evaluate_all("nodes=>nodes.map(n=>n.href)"):
                    if link.startswith(url):
                        seen.add(urldefrag(link))
                    else:
                        assert urlsplit(link).scheme in ("mailto","https"), (full, link)
                        external.add(link)
            for w in (WIDTHS if scan else [320, 820, 1440]):
                p.set_viewport_size(dict(width=w, height=740))
                assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), (mode, full, w)
                if not route and w == 320:
                    expect(p.locator(".hero .cta")).to_be_in_viewport(ratio=1)
            p.set_viewport_size(dict(width=1366 if mode == "light" else 390, height=844))
            if not route:
                for item in p.locator(".answers summary").all():
                    item.press("Enter")
                    expect(item.locator("..").locator("p")).to_be_visible()
                    assert item.evaluate("s=>!s.nextElementSibling.getAnimations().length")
                    item.press("Enter")
                    expect(item.locator("..").locator("p")).to_be_hidden()
                assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
            expect(p.locator('#main-navigation a[href$="coverage/"]')).to_have_count(1)
            expect(p.locator('footer a[href$="coverage/"]')).to_have_count(1)
            if route == "coverage/":
                check_reference(p)
            if scan:
                axe(p, mode+" "+(route or "home"))
            assert not p.evaluate("window.reads"), (full, p.evaluate("window.reads"))
            assert p.evaluate("!localStorage.length && !document.cookie")
            assert calls == [full], calls
            assert not errors, errors
        p.locator("main .cta").click()
        expect(p).to_have_url(url)
        assert len(titles) == len(PAGES)
        for dest, fragment in sorted(seen):
            assert dest in ids or dest == url+"import/" or dest.startswith(url+"notices/"), dest
            if dest==url+"import/" and fragment=="github":
                # Import tabs are mounted by React, outside the public document inventory.
                check=browser.new_page()
                try:
                    check.goto(dest+"#github")
                    expect(check.locator("#pick-github")).to_have_attribute("aria-selected","true")
                    expect(check.locator("#github-repo-url")).to_be_visible()
                    expect(button(check,"Analyze Public Repo")).to_be_visible()
                finally:
                    check.close()
            elif fragment:
                assert fragment in ids.get(dest, []) or (dest == url+"import/" and fragment in ("saved","settings")) or (
                    dest == url+"contact/" and fragment in ["permission","issue","question","general","support","feature"]), (dest,fragment)
            if dest.startswith(url+"notices/"):
                assert p.request.get(dest).ok
        p.close()
    print("PASS both themes, navigation, isolation and responsive crawl",url, len(seen), sorted(external),flush=True)


def check_motion(browser, url):
    p = browser.new_page(reduced_motion="no-preference", has_touch=True)
    p.goto(url)
    for width in (360, 1280):
        p.set_viewport_size(dict(width=width, height=780))
        summary = p.locator(".answers summary").first
        # Sample both directions deterministically without relying on frame rates.
        result = summary.evaluate("""s=>{
          const panel=s.nextElementSibling, details=s.parentElement;
          function sample(){
            s.click();
            const a=panel.getAnimations()[0];
            a.pause();
            const duration=a.effect.getComputedTiming().duration;
            const heights=[0.1,0.5,0.9].map(t=>{
              a.currentTime=t*duration;
              return panel.getBoundingClientRect().height;
            });
            return heights;
          }
          const up=sample(), down=sample();
          s.click();
          return [up,down];
        }""")
        up, down = result
        assert 0 < up[0] < up[1] < up[2] and down[0] > down[1] > down[2] >= 0, result
        p.wait_for_function("""()=>{ const d=document.querySelector('.answers details');
            return d.open && !d.querySelector('.answer-content').getAnimations().length; }""")
        if width==360:
            summary.tap()
        else:
            summary.press("Enter")
        expect(p.locator(".answers details").first.locator("p")).to_be_hidden()
        assert not p.locator(".answers details").first.evaluate("d=>d.open")
    p.close()
    print("PASS FAQ expansion, collapse, rapid reversal, touch and keyboard", flush=True)


def check_reference(p):
    field=p.get_by_role("textbox",name="Search coverage")
    profiles=p.locator("#languages tbody tr")
    expect(profiles).to_have_count(70)
    expect(p.locator("#frameworks tbody tr")).to_have_count(10)
    icons=p.locator('[id^="py-"] tbody b svg')
    expect(icons).to_have_count(40)
    assert len(set(icons.evaluate_all("els=>els.map(e=>e.innerHTML)")))==40
    js=p.locator('[id^="js-"] tbody b svg')
    expect(js).to_have_count(50)
    assert len(set(js.evaluate_all("els=>els.map(e=>e.innerHTML)")+icons.evaluate_all("els=>els.map(e=>e.innerHTML)")))==90
    other=p.locator("#other-tech tbody b svg")
    expect(other).to_have_count(30)
    assert len(set(p.locator('[id^="py-"] tbody b svg,[id^="js-"] tbody b svg,#other-tech tbody b svg').evaluate_all("els=>els.map(e=>e.innerHTML)")))==120
    field.fill("tech:spring-boot")
    expect(p.locator("tbody tr:visible")).to_contain_text("Spring Boot")
    field.fill("tech:redux-toolkit")
    expect(p.locator("tbody tr:visible")).to_contain_text("Redux Toolkit")
    field.fill("sklearn")
    expect(p.locator("tbody tr:visible")).to_contain_text("scikit-learn")
    field.fill("")
    expect(p.locator("#formats tbody tr")).to_have_count(6)
    assert len(set(profiles.locator("b").evaluate_all("els=>els.map(e=>e.innerHTML)")))==70
    for term, count, token in [(".v",2,"lang:verilog"),(".h",3,"lang:cpp"),("CMakeLists.txt",1,"lang:cmake"),
                               ("App.tsx",1,"lang:typescript"),("lang:python",1,"lang:python"),("Gemfile",1,"lang:ruby")]:
        field.fill(term)
        expect(p.locator("tbody tr:visible")).to_have_count(count)
        expect(p.get_by_text(token,exact=True)).to_be_visible()
    field.press("Escape")
    p.locator('[data-scope="frameworks"]').click()
    field.fill("configureStore")
    expect(p.locator("tbody tr:visible")).to_have_count(1)
    expect(p.locator("tbody tr:visible")).to_contain_text("Redux Toolkit")
    field.fill("xyzzy")
    p.locator("#reset").click()
    expect(field).to_be_focused()
    expect(p.locator("tbody tr:visible")).to_have_count(70 + 40 + 50 + 30 + 10 + 6)


def route_checks(browser,url):
    p=browser.new_page(viewport=dict(width=390,height=844),color_scheme="light",reduced_motion="reduce")
    p.set_default_timeout(10000)
    p.goto(url)
    p.keyboard.press("Tab")
    expect(p.locator(".skip")).to_be_focused()
    p.keyboard.press("Enter")
    expect(p.locator("main")).to_be_focused()
    p.locator("#toggle").press("Enter")
    expect(p.locator("#main-navigation a").first).to_be_focused()
    p.keyboard.press("Escape")
    expect(p.locator("#toggle")).to_be_focused()
    p.locator("#theme-control").click()
    p.locator('#themes input[value=dark]').check()
    expect(p.locator("html")).to_have_attribute("data-theme","dark")
    for i, name in enumerate(["TopNav","CatalogPage","CheckoutPage","App"]):
        p.locator("#next").click()
        expect(p.locator(".proof:visible code")).to_contain_text("{ "+name+" }")
        assert p.evaluate("""()=>{const r=document.querySelector('.sample').getBoundingClientRect();
            return [...document.querySelectorAll('.node')].every(el=>!el.offsetWidth ||
            (el.getBoundingClientRect().left>=r.left && el.getBoundingClientRect().right<=r.right))}""")
    p.locator("#previous").click()
    expect(p.locator("#count")).to_have_text("4")
    p.get_by_role("link", name="Reveal my code map").click()
    expect(p).to_have_url(url+"import/")
    expect(p.locator("html")).to_have_attribute("data-theme","dark")
    button(p,"Try isolated demo").click()
    expect(p).to_have_url(url+"import/#workspace",timeout=20000)
    expect(p.locator(".react-flow__node").first).to_be_attached(timeout=20000)
    p.go_back()
    expect(button(p,"Resume workspace")).to_be_visible()
    p.go_forward()
    expect(p.locator(".react-flow__node").first).to_be_attached()
    p.go_back()
    button(p,"Resume workspace").click()
    expect(p).to_have_url(url+"import/#workspace")
    p.reload()
    p.get_by_role("link",name="View saved projects").click()
    expect(p.locator("#saved")).to_be_focused()
    p.get_by_role("link",name="RepoGraph home").click()
    expect(p).to_have_url(url)
    p.close()
    print("PASS keyboard, demo cycle, persistent theme, workspace history and cold recovery",flush=True)


def source(browser, url, scan):
    data=io.BytesIO()
    with zipfile.ZipFile(data,"w") as z:
        lines=['/**',' * Test source',' */','const value: number = 42;', '', '// '+'wide '*80]
        lines+=['// example']*2993+['/*','continued','*/','export const id=8;']+['']*140
        z.writestr("src/storage.ts","\n".join(lines))
        z.writestr("src/index.html",'<div id="root"><script>const x = 3;</script></div>')
    for mode, width, height in [("light",1536,726),("dark",390,844)]:
        p=browser.new_page(viewport=dict(width=width,height=height),has_touch=width==390,
                           color_scheme=mode,reduced_motion="reduce")
        p.set_default_timeout(8000)
        p.goto(url+"import/")
        upload(p,dict(name='sample.zip',mimeType='application/zip',buffer=data.getvalue()))
        button(p,"Table View").click()
        if width < 1024:
            p.locator(".matrix-item").filter(has_text="storage.ts").first.tap()
            expect(p.get_by_role("dialog",name="Inspector")).to_have_count(0)
            button(p,"Inspect").tap()
        else:
            p.get_by_role("row").filter(has_text="storage.ts").first.click()
        button(p,"Source Preview").click()
        box=p.locator(".source-scroll")
        expect(box).to_be_visible()
        expect(box.locator(".syntax-number").first).to_have_text("42")
        p.evaluate("document.fonts.ready")
        geometry=box.evaluate("""box=>{
          const rows=[...box.querySelectorAll('.source-line')];
          const num=rows[0].querySelector('.line-number'),x=num.getBoundingClientRect().x;
          const lined=rows.every(row=>{
           const a=row.querySelector('pre'),b=row.querySelector('.line-number');
           return a.offsetHeight===b.offsetHeight && row.offsetHeight===a.offsetHeight &&
           Math.abs(a.getBoundingClientRect().y-b.getBoundingClientRect().y)<.6;
          });
          box.scrollLeft=320;
          const sticky=box.scrollLeft>0 && Math.abs(x-num.getBoundingClientRect().x)<.6;
          box.scrollLeft=0;
          return [lined,sticky,num.offsetHeight,num.offsetWidth,Math.floor(box.clientHeight/num.offsetHeight)]
        }""")
        print("Source",width,geometry,flush=True)
        assert geometry[0] and geometry[1] and 20<=geometry[2]<=24 and geometry[3]<70 and geometry[4]>=20
        if scan:
            axe(p, mode+" source rows")
        button(p,"Select line 4").click()
        expect(box.locator('[aria-current] pre')).to_have_text(lines[3])
        box.press("PageDown")
        expect(box.locator(".syntax-comment").first).to_have_text("continued")
        p.keyboard.press("Escape")
        p.close()
    print("PASS compact source rows, horizontal sticky gutter, line selection and page context",flush=True)


def main():
    with tempfile.TemporaryDirectory() as temp, sync_playwright() as play:
        shutil.copytree(ROOT/"dist",temp,dirs_exist_ok=True)
        shutil.copytree(ROOT/"dist",Path(temp,"repograph"))
        handler=functools.partial(Site,directory=temp)
        with ThreadingHTTPServer(("127.0.0.1",0),handler) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            for engine in os.getenv("RG_SITE_ENGINES","chromium").split(","):
                scan=engine=="chromium"
                browser=getattr(play,engine).launch(**({"executable_path":os.getenv("CHROMIUM_BIN")} if scan else {}))
                print("Public tests",engine,browser.version,flush=True)
                base=f"http://127.0.0.1:{server.server_port}/"
                public(browser,base+"repograph/",scan)
                public(browser,base,False)
                check_motion(browser,base+"repograph/")
                contact(browser,base+"repograph/",scan)
                for suffix in ("repograph/",""):
                    route_checks(browser,base+suffix)
                source(browser,base+"repograph/",scan)
                browser.close()
            server.shutdown()


if __name__=="__main__":
    main()
