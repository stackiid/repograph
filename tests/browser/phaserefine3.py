"""Check a public branch with synthetic replies, the folder map and table scroll."""
import os
from urllib.parse import urlparse
from phase01 import ROOT, sync_playwright, expect, axe
from phaseui01 import button
from major41_mixed import ready

URL = (ROOT/"dist/import/index.html").as_uri()


def public_import(browser):
    p = browser.new_page(reduced_motion="reduce")
    calls = []
    def respond(route):
        req = route.request
        assert req.method == "GET" and not req.post_data
        assert not {"authorization","cookie","referer"}.intersection(req.all_headers())
        u=urlparse(req.url)
        calls.append((u.netloc,u.path))
        headers={"Access-Control-Allow-Origin":"*"}
        if u.netloc=="raw.githubusercontent.com":
            assert u.path.startswith("/sample/project/dev/")
            text = "export const a = 1;" if u.path.endswith("a.ts") else "import {a} from './lib/a'; export const b = a;"
            route.fulfill(body=text,headers=headers)
        elif u.path=="/repos/sample/project/git/trees/dev":
            assert u.query=="recursive=1"
            route.fulfill(json={"tree":[{"type":"blob","path":f} for f in ("lib/a.ts","main.ts")]},headers=headers)
        else:
            assert u.netloc=="api.github.com" and u.path=="/repos/sample/project"
            route.fulfill(json={"default_branch":"main","size":1},headers=headers)
    p.route("https://**/*",respond)
    p.goto(URL+"#github")
    field=p.locator("#github-repo-url")
    expect(field).to_be_visible()
    field.fill("https://github.com/sample/project/tree/dev")
    axe(p,"Refine 3 explicit public import")
    assert not calls
    button(p,"Analyze Public Repo").click()
    ready(p)
    expect(p.locator(".react-flow__edge")).to_have_count(1)
    assert len(calls)==4 and len(set(calls))==4,calls
    assert all(domain in ("raw.githubusercontent.com","api.github.com") for domain,_ in calls)
    button(p,"Folders").click()
    expect(button(p,"Expand folder lib")).to_be_visible()
    expect(p.locator(".react-flow__edge")).to_have_count(0)
    button(p,"Expand folder lib").press("Space")
    expect(p.locator(".react-flow__edge")).to_have_count(1)
    assert len(calls)==4
    p.close()
    print("PASS branch URL, four intercepted read-only GETs, no requests while editing, local dependency")


def wheel(p):
    outer=p.locator(".file-matrix")
    p.locator("tbody tr").nth(2).hover()
    start=outer.evaluate("n=>n.scrollTop")
    p.mouse.wheel(0,280)
    p.wait_for_function("s=>document.querySelector('.file-matrix').scrollTop>s",arg=start)
    # Let the previous wheel input finish its native momentum before reversing.
    p.wait_for_timeout(550)
    down=outer.evaluate("n=>n.scrollTop")
    for _ in range(12):
        p.mouse.wheel(0,-5)
    p.wait_for_function("s=>document.querySelector('.file-matrix').scrollTop<s",arg=down)
    print("PASS vertical scroll on row and small pixel deltas",start,down,outer.evaluate("n=>n.scrollTop"))
    outer.focus()
    outer.press("Home")
    expect(outer).to_be_focused()


def folders(browser,phone):
    p=browser.new_page(viewport=dict(width=320 if phone else 1440,height=740),
        has_touch=phone,color_scheme="dark" if phone else "light",
        reduced_motion="reduce" if phone else "no-preference")
    p.set_default_timeout(10000)
    errors=[]
    p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto(URL)
    button(p,"Try isolated demo").click()
    ready(p)
    expect(button(p,"Graph Canvas")).to_have_attribute("aria-pressed","true")
    assert p.locator(".surface-switch button").all_text_contents()==["Graph","Folders","Table","Source"]
    assert p.locator(".surface-strip").evaluate("n=>n.scrollWidth<=n.clientWidth+1")
    button(p,"Folders").click()
    cards=p.locator(".react-flow__node-fileNode")
    expect(cards).to_have_count(2)
    assert set(cards.evaluate_all("ns=>ns.map(n=>n.dataset.id)"))=={"/src","tsconfig.json"}
    src=button(p,"Expand folder src")
    expect(src).to_have_attribute("aria-expanded","false")
    if phone:
        src.tap()
    else:
        src.press("Enter")
    expect(button(p,"Collapse folder src")).to_have_attribute("aria-expanded","true")
    expect(cards).to_have_count(10)
    expect(p.locator(".react-flow__edge")).to_have_count(1)
    expect(p.locator(".folder-branches path")).to_have_count(1)
    if phone:
        expect(p.locator(".rg-signal")).to_have_count(0)
    else:
        expect(p.locator(".rg-signal").first).to_be_visible()
    # Audit final colors after the finite node entrance. Pulses keep running.
    p.locator(".surface-graph").evaluate("n=>Promise.allSettled(n.getAnimations({subtree:true}).filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished))")
    axe(p,"Refine 3 open folder "+("phone" if phone else "desktop"))
    button(p,"Expand folder src/components").click()
    button(p,"Expand folder src/components/layout").click()
    node=p.locator('.react-flow__node[data-id="src/components/layout/TopNav.tsx"]')
    expect(node).to_be_visible()
    node.click()
    expect(p.locator(".folder-strip")).to_contain_text("Reveal links")
    p.locator(".folder-strip button").first.click()
    expect(p.locator(".react-flow__edge")).to_have_count(7)
    button(p,"Source").click()
    expect(p.locator(".source-pane")).to_contain_text("src/components/layout/TopNav.tsx")
    button(p,"Folders").click()
    expect(node).to_be_visible()
    button(p,"Collapse folder src/components").press("Enter")
    expect(node).to_have_count(0)
    button(p,"Expand folder src/components").press("Enter")
    expect(button(p,"Expand folder src/components/layout")).to_be_visible()
    expect(node).to_have_count(0)
    button(p,"Collapse all folders").click()
    expect(cards).to_have_count(2)
    button(p,"Table View").click()
    if not phone:
        expect(p.locator("tbody tr")).to_have_count(19)
        wheel(p)
        axe(p,"Refine 3 keyboard scroll region")
    button(p,"Folders").click()
    expect(cards).to_have_count(2)
    button(p,"Graph Canvas").click()
    expect(cards).to_have_count(19)
    expect(p.locator(".react-flow__edge")).to_have_count(22)
    assert not errors,errors
    print("PASS root, nested disclosure, visible dependencies, source, table and full graph",p.viewport_size)
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN"))
        public_import(browser)
        folders(browser,False)
        folders(browser,True)
        browser.close()
