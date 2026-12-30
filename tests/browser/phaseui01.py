from retention import keep_source
from ui_controls import pick_choice
"""UI Phase 1. Use disposable origins for the separate document and offline rehearsal."""
import functools
import hashlib
import os
from pathlib import Path
import shutil
import tempfile
import threading

from phase01 import ROOT, ThreadingHTTPServer, sync_playwright, upload, repository, expect, axe
from phase07 import ReleaseHandler
from renderer import layered

WIDTHS = [320, 360, 390, 430, 600, 768, 820, 1024, 1280, 1366, 1440, 1920, 2560]
STAGE = ROOT / "review-dist/repograph"

def button(page, name):
    return page.get_by_role("button", name=name, exact=True)


def preferences(browser, url):
    p = browser.new_page(color_scheme="light", reduced_motion="no-preference")
    calls = []
    p.on("request", lambda r: calls.append(r.url) if r.url.startswith("http") else None)
    p.goto(url)
    expect(p.get_by_role("heading", name="What depends on this file?")).to_be_visible()
    assert calls == [url]
    assert p.evaluate("localStorage.length === 0 && !document.cookie")
    assert p.evaluate("async()=>!(await indexedDB.databases()).length")
    assert p.evaluate("async()=>!(await navigator.serviceWorker.getRegistrations()).length")
    p.get_by_role("link", name="Reveal my code map").click()
    expect(p).to_have_url(url+"import/")
    html = p.locator("html")
    expect(html).to_have_attribute("data-theme", "light")
    expect(html).to_have_attribute("data-density", "comfortable")
    assert calls == [url, url+"import/"], calls
    p.emulate_media(reduced_motion="reduce")
    assert p.evaluate("CSSNumericValue.parse(getComputedStyle(document.documentElement).getPropertyValue('--press')).to('ms').value") == 0
    p.emulate_media(reduced_motion="no-preference")
    assert p.evaluate("CSSNumericValue.parse(getComputedStyle(document.documentElement).getPropertyValue('--press')).to('ms').value") == 90
    assert p.evaluate("""async()=>{await document.fonts.ready;return ['Inter','JetBrains Mono']
      .every(f=>Array.from(document.fonts).some(x=>x.family.replaceAll('"','')===f && x.status==='loaded'))}""")
    expect(p.locator('link[rel=icon]')).to_have_attribute("type","image/svg+xml")
    assert p.locator('link[rel=icon]').get_attribute('href').startswith('data:image/svg+xml;base64,PHN2')
    p.emulate_media(color_scheme="dark")
    expect(html).to_have_attribute("data-theme", "dark")
    button(p, "Switch to light theme").click()
    button(p, "Limits and privacy").click()
    pick_choice(p.get_by_label("Graph density"), "compact")
    pick_choice(p.get_by_label("Motion preference"), "reduced")
    p.reload()
    for name, value in [("theme","light"),("density","compact"),("motion","reduced")]:
        expect(html).to_have_attribute("data-"+name, value)
    assert p.evaluate("document.getAnimations().filter(a=>a.playState==='running').length===0")
    axe(p, "restored private import")
    p.goto(url+"import/#saved")
    expect(p.locator("#saved")).to_be_focused()
    p.reload()
    expect(p.locator("#saved")).to_be_focused()
    for width in WIDTHS:
        p.set_viewport_size(dict(width=width,height=740))
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),width
    p.set_viewport_size(dict(width=1440,height=900))
    button(p,"Try isolated demo").click()
    expect(p.locator(".react-flow__node").first).to_be_attached(timeout=15000)
    assert "pulse" not in p.url and "main.tsx" not in p.url
    assert p.goto(url+"import/no-file.html").status == 404
    p.close()
    print("PASS clean Home, direct private entry, fonts, theme, motion, density, saved bookmark and 404")


def frames(browser, url):
    page = browser.new_page(reduced_motion="reduce",color_scheme="light")
    errors, calls = [], []
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("request",lambda r:calls.append(r.url) if r.url.startswith("http") else None)
    page.goto(url)
    def show(key):
        page.evaluate("(k)=>location.hash=k",key)
        expect(page.locator(f'[data-screen="{key}"]')).to_be_visible()
    for width in WIDTHS:
        page.set_viewport_size(dict(width=width,height=740))
        for k in ("home","zip","github","snapshot","failed","reading","map","files","table","source","saved"):
            show(k)
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(width,k)
            if k=="zip":
                assert page.locator(".primary:visible").bounding_box()["y"] < 615
            if k=="map":
                assert page.locator(".branch .file").filter(visible=True).count()==4
                assert page.evaluate("""()=>[...document.querySelectorAll('article:not([hidden]) .branch .file')]
                  .every(x=>x.scrollWidth<=x.clientWidth && x.scrollHeight<=x.clientHeight)"""),width
    for theme,width in [("light",1440),("dark",390)]:
        page.set_viewport_size(dict(width=width,height=844))
        page.emulate_media(color_scheme=theme)
        for k in ("home","zip","failed","map","source","reading"):
            show(k)
            axe(page, f"review {theme} {k}")
    show("home")
    page.locator("[data-mode]:visible").focus()
    page.keyboard.press("Tab")
    expect(page.locator(".primary:visible")).to_be_focused()
    page.keyboard.press("Enter")
    expect(page.locator('[data-screen="zip"]')).to_be_visible()
    for text,frame in [("Choose ZIP","reading"),("View finished example","map"),
                       ("Files","files"),("Graph","map"),("Open source","source")]:
        page.get_by_role("link",name=text,exact=True).click()
        expect(page.locator(f'[data-screen="{frame}"]')).to_be_visible()
    expect(page.locator(".editor:visible>div").nth(2)).to_contain_text('import { App } from "./App";')
    page.keyboard.press("Escape")
    expect(page.locator(".network:visible")).to_be_visible()
    assert not errors and calls == [url], (errors,calls)
    page.close()
    print("PASS 11 design frames across 13 widths, keyboard, file switch, source evidence, no remote calls")


def upgrade(browser, url, target):
    context = browser.new_context(reduced_motion="reduce")
    p = context.new_page()
    p.goto(url+"import/" if (target/"import/index.html").exists() else url)
    button(p,"Limits and privacy").click()
    button(p,"Enable offline launch").click()
    panel=p.get_by_role("region",name="Offline launch")
    expect(panel).to_contain_text("Offline launch is ready",timeout=30000)
    p.keyboard.press("Escape")
    upload(p,repository())
    button(p,"Save").click()
    keep_source(p, previous=True)
    expect(button(p,"Saved")).to_be_visible()
    p.evaluate("()=>caches.open('unrelated')")
    shutil.copytree(STAGE,target,dirs_exist_ok=True)
    p.goto(url)
    expect(p.locator("h1")).to_contain_text("What depends")
    expect(p.locator("body")).not_to_contain_text("engineering")
    p.goto(url+"import/#saved")
    expect(button(p,"Open")).to_be_visible()
    # A Phase 10 registration must upgrade in place, without a child registration.
    p.evaluate("async()=> (await navigator.serviceWorker.getRegistration()).update()")
    digest=hashlib.sha256((target/"import/index.html").read_bytes()).hexdigest()
    p.evaluate("""async hash => {
      const end=performance.now()+12000;
      while(performance.now()<end) {
        const keys=await caches.keys();
        if(keys.length===2 && keys.some(k=>k.endsWith(hash))) return;
        await new Promise(resolve=>setTimeout(resolve,60));
      }
      throw Error('Upgrade incomplete '+JSON.stringify(await caches.keys()));
    }""",digest)
    assert p.evaluate("async()=> (await navigator.serviceWorker.getRegistrations()).map(r=>r.scope)")==[url]
    entries=p.evaluate("""async()=>Promise.all((await caches.keys()).map(async k=>
      [k,(await (await caches.open(k)).keys()).map(r=>r.url)]))""")
    assert ["unrelated",[]] in entries
    assert sorted(u for _,urls in entries for u in urls)==[url+"import/index.html",url+"index.html"], entries
    context.set_offline(True)
    cold=context.new_page()
    for path in ("","index.html","import/","import/index.html"):
        response=cold.goto(url+path)
        assert response.from_service_worker and response.ok,path
        if path.startswith("import"):
            expect(button(cold,"Open")).to_be_visible()
        else:
            expect(cold.locator("h1")).to_contain_text("What depends")
    button(cold,"Open").click()
    expect(button(cold,"Export")).to_be_visible()
    expect(cold.locator("h1")).to_contain_text("engineering")
    context.close()
    print("PASS root worker upgrade, two verified offline documents, private save, unrelated caches")


def stress(browser,url):
    for count,width in [(120,1),(800,20)]:
        p=browser.new_page(reduced_motion="reduce")
        p.goto(url)
        upload(p,layered(count,width))
        expect(p.locator('canvas.map-layer[data-ready=true]' if count>=700 else ".react-flow__node").first).to_be_attached(timeout=60000)
        p.get_by_role("searchbox").first.fill("n0.ts")
        expect(p.locator(".react-flow__node-fileNode")).to_have_count(1,timeout=30000)
        p.close()
    print("PASS long chain and layered 800-file renderer search")


def main():
    with tempfile.TemporaryDirectory() as temp:
        target=Path(temp,"repograph")
        previous=Path(os.getenv("RG_UI_PREVIOUS",ROOT/"review-dist/legacy"))
        if os.getenv("RG_UI_PREVIOUS"):
            pairs = {
                ("173227749a8106937f334920a0193f1c77055f24e8ada163a0d1af6881f51385", "52e47d82497d8e7fe8d9a9c831268a70ab7db4dcebf4a411077887edccf442ef"): "UI Phase 7",
                ("f45f7ddac1db5a2300b025522f22d3ad8da7fb1bff65bf0d4768363410a7f3f2",
                 "90b98762332be535eb258f44dbca7f3b6aa74479425649ffa0b8b366c4ebb424"): "UI Phase 6",
                ("39795f5b142521e360a365ab5d930fa3ee8ae953b8513b07869d649a4ecc2244",
                 "ca68a119d3717b59ef7b1c41c08419b4807d8a986dab3be1ec74b91856179581"): "UI Phase 5",
                ("af2e5fc1cecbee491d79fd2fbefad731bcd993d76bfca40931b98a10436893b0",
                 "c70b9bda842675e338ae227deb1af985aab4aa5bcafdbfd99ea0f3ed74dd3332"): "UI Phase 4",
                ("058ab060618fcec5730135fe59cebeb0be6a83ad0f3e2910de92fa54c3c9877c",
                 "a77c75dcf2183e714b530d064e6cda622f0c613d5cc62035a4618b3eff348b8b"): "UI Phase 3",
                ("7eefd554afc08773fe76132cf39e01aad861fe4ccae1064cc48ccb68e303996f",
                 "39be382510f301b15e283ebbab1e44cd3a85444c4511fd5c7ce30c647eb806d4"): "UI Phase 2",
                ("dce2d3f62b2651205c563e8320cb7841f4375cec952c61673a556cdfc30b956d",
                 "517be0bbbd502af1671771ba1f103000c3dda70a51d73095653697f6124594ae"): "Phase 10",
                ("b4466071d12b3a0accf7797542db7171852d855caf2d1490e26eb5be72d503fd",
                 "51d199cef1d6fa8832627f07883ffc3d1bc9a1bb299a94b57a228ab2e712c36e"): "UI Phase 1",
            }
            pairs[("173227749a8106937f334920a0193f1c77055f24e8ada163a0d1af6881f51385","0cba1eca5aa4da9a10c7a782d25c5fe243346533b7eed77434d85c6f9c16836e")]="Major-1"
            pairs[("ebd9392166c0ccd9784227b7dbb0f615a851428af299c5955bb52133cd22e025","3f2625f0a27d8281ca703e7b14e4871eaf88b0c3de54bfc68e91c86790fcc860")]="Major-2"
            pairs[("c27e5199c4261c72ab1b88438d2fdf2e1983f372ba4348ab01d9ec9b6a9f5623","c3057ab7db949d1ff59502b450dad4a3c110c801459976c593ece85fd9ec94e3")]="Major-2.1"
            pairs[("220926dd12113ef7d07d42a8063f6b26767a66fd94812ae8d453b42e375cf78c","88032f2bdc369d71ab77d81d15b61fa6d2e067236ebd177b0c72bcbb087eb5c1")]="Major-2.2"
            pairs[("c28d7d5f4c9cba974c707fbcfd3285a0ec5c751d0bbd16add0ab96d7a4f14601",
                   "8d3f958c29b31a93db1ef6927be4404ff32d892a3e7989e4fb034c98d5b56a9a")]="Refine-1"
            pairs[("c28d7d5f4c9cba974c707fbcfd3285a0ec5c751d0bbd16add0ab96d7a4f14601","141faf9d5bd5759e1f3ef4f016b151c0120a69111c51121428d100a6b9be0399")]="Defeat 1"
            pairs[("c28d7d5f4c9cba974c707fbcfd3285a0ec5c751d0bbd16add0ab96d7a4f14601","1124b0e6b654bd6482aefe4b82ffb2a46ef2f0eb04c71c5e19d20d75db6a0e11")]="Defeat 2"
            pair = tuple(hashlib.sha256((previous/file).read_bytes()).hexdigest()
                         for file in ("index.html","repograph-sw.js"))
            assert pair in pairs, pair
            if pairs[pair]=="Defeat 2":
                assert hashlib.sha256((previous/"import/index.html").read_bytes()).hexdigest()=="6307f13a16f6128138c694143655cd22c081055bc005ab40c41ff0380b3631de"
            if pairs[pair]=="Defeat 1":
                assert hashlib.sha256((previous/"import/index.html").read_bytes()).hexdigest()=="1ba087824bb92a1f9a07c7da26267e338f2e109eb52881c229de4029ceffa049"
            if pairs[pair]=="Refine-1":
                assert hashlib.sha256((previous/"import/index.html").read_bytes()).hexdigest()=="7283d930bdbe3ec818a277bc51d753ece73407af07190706b003f5bf9bb6f1a3"
            if pairs[pair]=="Major-2.2":
                assert hashlib.sha256((previous/"import/index.html").read_bytes()).hexdigest()=="334a4c2571f4469c78db4a8a3d911cd165ed51a59ac04c099a29841e78fd7bd3"
            if pairs[pair]=="Major-2.1":
                assert hashlib.sha256((previous/"import/index.html").read_bytes()).hexdigest()=="4c8db2707105ac4c786aff61953191515539b8cb81624c902ca42524be059390"
            if pairs[pair]=="Major-2":
                assert hashlib.sha256((previous/"import/index.html").read_bytes()).hexdigest()=="0f737e4e689689e7fd75b6bc48883869b5fffa1a46c81cee482959e2caf3b449"
            if pairs[pair]=="Major-1":
                assert hashlib.sha256((previous/"import/index.html").read_bytes()).hexdigest()=="988a320c79a3fe2569a920711555c8e6f4034be32131153c591f31514c061008"
            if pairs[pair]=="UI Phase 7":
                assert hashlib.sha256((previous/"import/index.html").read_bytes()).hexdigest()=="1eea33287cd2088e6efdd364fcf8ee8806a0a292d001dda0f9375f0cc5de19f2"
            if pairs[pair]=="UI Phase 6":
                assert hashlib.sha256((previous/"import/index.html").read_bytes()).hexdigest()=="815abb8ed15d1f455babcfc7f9ec6c94e0d9421a1c61aa61aa5124253d964734"
            if pairs[pair]=="UI Phase 5":
                assert hashlib.sha256((previous/"import/index.html").read_bytes()).hexdigest()=="b63e7be7be61cb6da3e79b23e9cd1b7d9ab0ab9ba3ba51992f4637b1bbd17875"
            if pairs[pair]=="UI Phase 4":
                assert hashlib.sha256((previous/"import/index.html").read_bytes()).hexdigest()=="7c1b2c395f291ba42774679c3fd9abc1cf5ee08e197d90559a68473bdfda221c"
            if pairs[pair]=="UI Phase 3":
                assert hashlib.sha256((previous/"import/index.html").read_bytes()).hexdigest()=="87bd0740f5525e19513dfb62ea535616730aaa34918b714ab6e6ae237a8638dd"
            print("Verified original",pairs[pair],"pair")
        shutil.copytree(previous,target)
        handler=functools.partial(ReleaseHandler,directory=temp)
        with ThreadingHTTPServer(("127.0.0.1",0),handler) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            try:
                url=f"http://127.0.0.1:{server.server_port}/repograph/"
                with sync_playwright() as play:
                    browser=play.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
                    upgrade(browser,url,target)
                    preferences(browser,url)
                    frames(browser,url+"review/")
                    stress(browser,url+"import/")
                    browser.close()
            finally:
                server.shutdown()

if __name__=="__main__":
    main()
