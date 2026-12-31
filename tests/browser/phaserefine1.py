"""Phone regression journeys against the built offline application."""
import io
import os
import re
import zipfile
from phase01 import ROOT, sync_playwright, expect, upload, axe
from phaseui01 import button
from phaseui05 import open_demo

HOME = (ROOT / "dist/index.html").as_uri()
ENTRY = (ROOT / "dist/import/index.html").as_uri()
SIZES = [(320,640),(360,740),(375,812),(390,844),(412,915),(430,932),
         (568,320),(640,320),(740,360),(844,390),(915,412),(768,1024),(820,1180),(912,1368)]

def page(b, errors, width=360, mode="dark", motion="reduce"):
    mobile = width < 1024
    p = b.new_page(viewport={"width":width, "height":780}, is_mobile=mobile,
                   has_touch=mobile, color_scheme=mode, reduced_motion=motion)
    p.set_default_timeout(12000)
    p.on("request", lambda r: errors.append(r.url) if r.url.startswith("http") else None)
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("crash", lambda *_: errors.append("crash"))
    return p

def palette_and_theme(b, errors):
    for width in [360,1440]:
        p = page(b, errors, width, "light", "no-preference")
        p.add_init_script("""{
          window.fades = [];
          document.addEventListener('animationstart',e=>{
            if(e.animationName==='rg-theme-fade') {
              window.fades.push(e.pseudoElement)
              document.documentElement.dataset.fadeObserved=String(window.fades.length)
            }
          },true)
        }""")
        root = p.locator("html")
        p.goto(HOME)
        expect(root).to_have_attribute("data-theme","light")
        assert not p.evaluate("window.fades")
        p.locator("#theme-control").click()
        p.locator('#themes input[value="dark"]').check()
        expect(root).to_have_attribute("data-theme","dark")
        expect(root).to_have_attribute("data-fade-observed","1")
        # A file navigation must not race the public page's preference write.
        p.wait_for_function("""() => JSON.parse(localStorage.getItem(
            'repograph_preferences_v1') || '{}').display?.color === 'dark'""")
        p.goto(ENTRY)
        button(p,"Switch to light theme").wait_for()
        expect(root).to_have_attribute("data-theme","dark")
        button(p,"Switch to light theme").click()
        expect(root).to_have_attribute("data-theme","light")
        expect(root).to_have_attribute("data-fade-observed","1")
        p.emulate_media(reduced_motion="reduce")
        button(p,"Switch to dark theme").click()
        expect(root).to_have_attribute("data-theme","dark")
        assert p.evaluate("window.fades.length===1 && !document.documentElement.dataset.colorFade")
        p.emulate_media(reduced_motion="no-preference")
        # The fallback is transient. Watch real mutations before the action so
        # a busy test client cannot miss the 360 ms interval between polls.
        p.wait_for_function("!matchMedia('(prefers-reduced-motion: reduce)').matches")
        p.evaluate("""() => {
          document.startViewTransition = undefined;
          const root = document.documentElement;
          window.fadeLog = [];
          window.fadeWatch = new MutationObserver(() => {
            window.fadeLog.push([root.dataset.theme, root.getAttribute('data-color-fade'), performance.now()]);
          });
          window.fadeWatch.observe(root, {attributes:true,attributeFilter:['data-color-fade']});
        }""")
        button(p,"Switch to light theme").click()
        expect(root).to_have_attribute("data-theme","light")
        p.wait_for_function("window.fadeLog.length >= 2", timeout=5000)
        states = p.evaluate("() => {fadeWatch.disconnect();return fadeLog}")
        print("Theme fallback",width,states,flush=True)
        assert [row[:2] for row in states]==[["light","true"],["light",None]],states
        assert states[1][2]>states[0][2]
        expect(root).not_to_have_attribute("data-color-fade","true")
        button(p,"Open command palette").click()
        if width < 1024:
            expect(p.locator("#palette-help")).to_contain_text("Tap a result")
            assert not re.search(r"\besc(?:ape)?\b",p.locator("body").inner_text(),re.I)
            axe(p,"phone jump and dismissal")
            button(p,"Close command palette").tap()
        else:
            expect(p.get_by_text("ESC",exact=True)).to_be_visible()
            p.keyboard.press("Escape")
        expect(p.get_by_role("dialog")).to_have_count(0)
        p.close()
    print("PASS public and app transitions, motion reduction, fallback, desktop and mobile Jump",flush=True)

def rotate(p,width,height):
    p.set_viewport_size(dict(width=width,height=height))
    p.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))")
    assert p.evaluate("""()=>{
      const dock=document.querySelector('.pocket-dock');
      const area=document.querySelector('.surface-body').getBoundingClientRect();
      return dock.getBoundingClientRect().bottom<=innerHeight+1 && area.height>=140 &&
        [...dock.querySelectorAll(':scope>button')].every(b=>b.clientHeight>=42 && b.clientWidth>=42) &&
        document.documentElement.scrollWidth<=innerWidth &&
        [...document.querySelectorAll('.editor-status,.surface-switch,.pocket-dock,.matrix-scroll,.matrix-tools,.matrix-item')]
          .every(e=>e.scrollWidth<=e.clientWidth+1)
    }"""),(width,height)

def center(p):
    if not p.locator(".command-strip > button").count():
        assert p.locator(".strip-track").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
        return
    assert p.locator(".command-strip > button").evaluate_all("""buttons => buttons.length &&
      buttons.every(b=>{
        const a=b.getBoundingClientRect(),i=b.querySelector('svg').getBoundingClientRect()
        return Math.abs(a.x+a.width/2-i.x-i.width/2)<1 && Math.abs(a.y+a.height/2-i.y-i.height/2)<1
      })""")

def toolbar_pages(p):
    """Reach every command by tapping the chevrons in each direction."""
    rotate(p,320,640)
    strip = p.locator(".strip-track")
    total = strip.locator("button:visible").count()
    for selector in (".strip-next", ".strip-prev"):
        seen = set()
        for _ in range(2 * total):
            center(p)
            seen.update(strip.evaluate("""e=>{
              const frame=e.getBoundingClientRect()
              return [...e.querySelectorAll('button')].flatMap((b,i)=>{
                const r=b.getBoundingClientRect()
                return r.width && r.left>=frame.left-1 && r.right<=frame.right+1 ? [i] : []
              })
            }"""))
            arrow = p.locator(selector)
            if not arrow.count():
                break
            arrow.tap()
            p.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))")
        assert not arrow.count() and len(seen)==total,(selector,seen,total)
    rotate(p,360,780)

def touch_map(p):
    open_demo(p,ENTRY)
    toolbar_pages(p)
    inspector=p.get_by_role("dialog",name="Inspector",exact=True)
    inspect=button(p,"Inspect")
    center(p)
    button(p,"Next workspace tools").tap()
    expect(button(p,"Previous workspace tools")).to_be_visible()
    center(p)
    button(p,"Previous workspace tools").tap()
    button(p,"Settings").tap()
    expect(button(p,"Close settings modal")).to_be_visible()
    assert not re.search(r"\besc(?:ape)?\b",p.get_by_role("dialog").inner_text(),re.I)
    axe(p,"settings from phone dock")
    button(p,"Close settings modal").tap()
    p.locator('.react-flow__node-fileNode[data-id="src/App.tsx"]').tap()
    expect(inspect).to_have_attribute("data-ready","true")
    expect(inspector).to_have_count(0)
    inspect.tap()
    expect(inspector).to_contain_text("App.tsx")
    button(p,"Close").tap()
    # Hit an actual visible segment in screen space, away from handles and controls.
    pt=p.evaluate("""()=>{
      for(const path of document.querySelectorAll('.react-flow__edge-path')){
        for(let i=1;i<30;i++){
          const at=path.getPointAtLength(path.getTotalLength()*i/30).matrixTransform(path.getScreenCTM())
          const target=document.elementFromPoint(at.x,at.y)
          if(target?.closest('.react-flow__edge')===path.closest('.react-flow__edge') &&
              at.x>5 && at.x<innerWidth-5) return [at.x,at.y]
        }
      }
    }""")
    assert pt
    p.touchscreen.tap(*pt)
    expect(inspector).to_have_count(0)
    expect(inspect).to_have_attribute("data-ready","true")
    inspect.tap()
    expect(p.get_by_label("Relationship evidence inspector")).to_be_visible()
    p.go_back()
    expect(inspector).to_have_count(0)
    button(p,"Table View").tap()
    expect(p.locator('.matrix-link[aria-pressed="true"]')).to_have_count(1)
    p.locator(".matrix-link").last.tap()
    expect(inspector).to_have_count(0)
    axe(p,"mobile links with direction")
    p.locator(".matrix-modes button").first.tap()
    button(p,"Filter table").tap()
    search=p.get_by_role("searchbox",name="Filter table")
    search.fill("no-such-file")
    expect(p.get_by_text("No matches. Try a shorter search.")).to_be_visible()
    search.fill("App.tsx")
    expect(p.locator(".matrix-item")).to_have_count(1)
    p.locator(".matrix-item").tap()
    expect(inspector).to_have_count(0)
    button(p,"Close table filter").tap()
    expect(p.locator(".matrix-item")).to_have_count(19)
    axe(p,"phone file list")
    for size in ("normal","larger"):
        p.evaluate('s=>document.documentElement.dataset.size=s',size)
        for width,height in SIZES:
            rotate(p,width,height)
            center(p)
    rotate(p,640,320)
    button(p,"Graph Canvas").tap()
    axe(p,"landscape combined tools")
    rotate(p,360,780)
    button(p,"Open file tree drawer").tap()
    p.wait_for_timeout(500)
    expect(p.get_by_role('tooltip')).to_have_count(0)
    p.locator('.tree-entry[data-file="src/App.tsx"]').tap()
    expect(p.get_by_role("dialog")).to_have_count(0)
    inspect.tap()
    expect(inspector).to_contain_text("App.tsx")
    button(p,"Close").tap()
    button(p,"Open command palette").tap()
    p.get_by_role("textbox",name="Search commands and files").fill("TopNav.tsx")
    p.keyboard.press("Enter")
    expect(p.get_by_role("dialog")).to_have_count(0)
    inspect.tap()
    expect(inspector).to_contain_text("TopNav.tsx")
    print("PASS graph node and edge tap, explicit Inspect, Back, table, palette, settings and centered arrows",flush=True)

def paged(b,errors):
    p=page(b,errors,320,"light")
    p.goto(ENTRY)
    raw=io.BytesIO()
    with zipfile.ZipFile(raw,"w") as z:
        for n in range(72):
            z.writestr("project/"+"folder"*13+f"/file{n:03d}.ts","export const v=1")
    upload(p,dict(name="deep.zip",mimeType="application/zip",buffer=raw.getvalue()))
    button(p,"Table View").tap()
    expect(p.locator(".matrix-item")).to_have_count(50)
    button(p,"Next table page").tap()
    expect(p.locator(".matrix-item")).to_have_count(22)
    rotate(p,320,650)
    axe(p,"phone long paths and pagination")
    button(p,"Previous table page").tap()
    expect(p.locator(".matrix-item")).to_have_count(50)
    p.close()

if __name__=="__main__":
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN"))
        errors=[]
        palette_and_theme(browser,errors)
        phone=page(browser,errors)
        touch_map(phone)
        phone.close()
        paged(browser,errors)
        assert not errors,errors
        browser.close()
        print("PASS offline Refine-1 checks at 14 sizes and two text sizes")
