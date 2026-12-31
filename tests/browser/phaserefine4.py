"""Verify local limits, navigation, introduction and delivered detail images."""
import os,io,json,zipfile
from PIL import Image
from phase01 import ROOT, sync_playwright, expect, axe, upload
from phaseui01 import button
from map_fixture import sample

def check(browser, root, private=False):
    p=browser.new_page(viewport={"width":1400,"height":900},reduced_motion="reduce")
    p.set_default_timeout(30000)
    p.add_init_script("""if (!localStorage.getItem('repograph_preferences_v1'))
      localStorage.setItem('repograph_preferences_v1', JSON.stringify({options:{maxArchiveBytes:62914560}}));""")
    errors=[]
    p.on('pageerror', lambda err:errors.append(str(err)))
    p.on("request",lambda r:errors.append(r.url) if r.url.startswith("http") else None)
    p.goto((root/("index.html" if private else "import/index.html")).as_uri())
    expect(p.locator(".limit-list")).to_contain_text("1 GB")
    expect(button(p,"Open ZIP")).to_have_count(0)
    expect(button(p,"Select folder files")).to_have_count(0)
    expect(button(p,"Open folder")).to_have_count(1)
    expect(button(p,"Choose ZIP file")).to_have_count(1)
    expect(p.locator("#pick-github")).to_have_count(0 if private else 1)
    p.reload()
    expect(p.locator(".limit-list")).to_contain_text("1 GB")
    assert p.evaluate("JSON.parse(localStorage.getItem('repograph_preferences_v1')).options.maxArchiveBytes")==10**9
    if not private:
        expect(p.locator(".import-home-label")).to_have_text("Home")
        axe(p,"single local picker")
    p.evaluate("""()=>{
      window.ticks=[];
      new MutationObserver(()=>{
        const el=document.querySelector('.countdown-clock strong')
        if(el && el.textContent!==ticks.at(-1)?.[0]) ticks.push([el.textContent,performance.now()])
        if(!el && ticks.length && !window.endTime)window.endTime=performance.now()
      }).observe(document.body,{childList:true,subtree:true,characterData:true})
    }""")
    upload(p,sample(68,204))
    expect(p.locator(".graph-countdown")).to_be_visible(timeout=25000)
    expect(p.locator(".surface-graph")).to_be_hidden()
    expect(p.locator(".graph-countdown")).to_have_count(0,timeout=18000)
    ticks,elapsed=p.evaluate("[ticks,window.endTime-ticks[0][1]]")
    assert [n for n,_ in ticks]==list("54321") and elapsed>=4950, (ticks,elapsed)
    print("PASS", "Private" if private else "Standard","1 GB migration, single pickers and 5 to 1 in",round(elapsed),"ms")
    button(p,"Export").click()
    button(p,"Export PNG").click()
    expect(button(p,"Download detail PNGs")).to_be_enabled()
    if not private:axe(p,"PNG detail sheets")
    with p.expect_download(timeout=120000) as d:
        button(p,"Download detail PNGs").click()
    with zipfile.ZipFile(d.value.path()) as z:
        assert z.testzip() is None
        assert sorted(z.namelist())==["INDEX.json","Map-01.png","Map-02.png"]
        index=json.loads(z.read("INDEX.json"))
        assert len(index["files"])==68 and len(index["links"])==204
        assert {f["page"] for f in index["files"]}=={1,2}
        assert any(l["fromPage"]!=l["toPage"] for l in index["links"])
        for name in ("Map-01.png","Map-02.png"):
            with Image.open(io.BytesIO(z.read(name))) as im:
                assert max(im.size)==4096 and im.format=="PNG"
                im.verify()
    assert not errors,errors
    print("PASS two lossless detail pages, 68 file paths and 204 indexed relationships")
    p.close()

def navigation(b,root):
    p=b.new_page()
    for width in (360,1440):
        p.set_viewport_size(dict(width=width,height=800))
        for path in sorted(root.glob("*/index.html")):
            if path.parent.name=="import":continue
            p.goto(path.as_uri())
            if p.locator("#toggle").is_visible():p.locator("#toggle").click()
            home=p.locator(".mast").get_by_role("link",name="Home",exact=True)
            expect(home).to_be_visible()
            assert home.evaluate("a=>a.href").rstrip("/").removesuffix("/index.html")==root.as_uri()
            assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
    p.close()
    print("PASS public Home links at phone and desktop widths")

if __name__=="__main__":
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
        check(b,ROOT/"dist")
        navigation(b,ROOT/"dist")
        b.close()
