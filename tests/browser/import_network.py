"""Control all GitHub replies without contacting a public repository."""
from phase01 import expect,axe
from phaseui01 import button


def network(browser,url,scan,capture):
    p=browser.new_page(color_scheme="dark",reduced_motion="reduce")
    p.set_default_timeout(8000)
    p.add_init_script("Object.defineProperty(navigator,'connection',{value:undefined})")
    p.goto(url)
    requests=[]
    paused=[]
    headers={"Access-Control-Allow-Origin":"*"}
    mode="pause"
    def respond(route):
        req=route.request
        requests.append(req.url)
        if mode=="pause" or (mode=="files" and req.url.endswith("/b.ts")):
            paused.append(route)
        elif isinstance(mode,int):
            route.fulfill(status=mode,body="",headers=headers)
        elif "git/trees/" in req.url:
            names=["a","b"] if mode!="large" else list(range(261))
            route.fulfill(json={"tree":[{"type":"blob","path":str(n)+".ts"} for n in names]},headers=headers)
        elif "raw.githubusercontent.com" in req.url:
            route.fulfill(body="export const a=42;",headers=headers)
        else:
            route.fulfill(json={"default_branch":"main","size":1},headers=headers)

    p.route("https://**/*",respond)
    p.locator("#pick-github").click()
    field=p.locator("#github-repo-url")
    submit=button(p,"Analyze Public Repo")
    alert=p.get_by_role("alert")
    field.fill("https://github.com/example/test?token=private")
    submit.click()
    expect(alert).to_contain_text("Enter a public")
    field.fill("example/test")
    assert not requests
    submit.click()
    expect(p.get_by_role("progressbar")).to_be_visible()
    assert p.get_by_role("progressbar").get_attribute("aria-valuenow") is None
    expect(p.locator(".import-busy .node-loader")).to_be_visible()
    capture(p,"unknown")
    button(p,"Cancel").click()
    expect(alert).to_contain_text("cancelled")
    paused.pop().abort()
    button(p,"Try again").click()
    expect(p.get_by_role("progressbar")).to_be_visible()
    p.evaluate("window.dispatchEvent(new Event('offline'))")
    expect(alert).to_contain_text("Connection lost")
    paused.pop().abort()
    for code,text in [(403,"permission"),(404,"private"),(429,"rate limit"),("large","260")]:
        mode=code
        button(p,"Try again").click()
        expect(alert).to_contain_text(text)
        if code==429:
            link=p.get_by_role("link",name="Download ZIP from GitHub")
            assert link.evaluate("""el=>{
                const color=getComputedStyle(el);
                return color.color!==color.backgroundColor;
            }"""), "GitHub recovery link must contrast with its background"
            capture(p,"rate")
            if scan:
                axe(p,"GitHub throttled and ZIP recovery")
    mode="files"
    button(p,"Try again").click()
    expect(p.locator("progress")).to_have_attribute("value","1")
    expect(p.locator("progress")).to_have_attribute("max","2")
    expect(p.locator(".import-busy .node-loader")).to_be_visible()
    capture(p,"count")
    if scan:
        axe(p,"exact file progress")
    paused.pop().fulfill(body="export const b=42;",headers=headers)
    expect(p.locator(".ui-workbar h1")).to_have_text("example/test",timeout=18000)
    expect(p.locator(".editor-status")).to_contain_text("2/2")
    expect(p.locator(".graph-countdown")).to_be_visible(timeout=10000)
    expect(p.locator(".graph-countdown")).to_have_count(0,timeout=12000)
    expect(p.locator(".surface-graph")).not_to_have_attribute("inert","")
    assert all("private" not in req for req in requests)
    p.close()
    print("PASS invalid URL, cancelled request, disconnect, 403, 404, 429, 261 files, counted progress, retry",flush=True)
