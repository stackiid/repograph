from retention import keep_source
from phase01 import upload, repository, expect, axe


def privacy(page, url, traffic):
    button = lambda name: page.get_by_role("button", name=name, exact=True)
    strict = page.get_by_role("checkbox", name="Strict Local-Only Mode", exact=True)
    repo = page.locator("#github-repo-url")
    api = "https://api.github.com/repos/example/fixture"
    tree = api + "/git/trees/main?recursive=1"
    raw = "https://raw.githubusercontent.com/example/fixture/main/src/a.ts"
    requests = []
    mode = ["ok"]
    paused = []

    def intercept(route):
        req = route.request
        if req.url == url:
            route.continue_()
            return
        requests.append(req)
        headers = {"Access-Control-Allow-Origin": "*"}
        if req.url == api and mode[0] == "ok":
            route.fulfill(json={"default_branch": "main", "size": 1}, headers=headers)
        elif req.url == tree:
            route.fulfill(json={"tree": [{"path":"src/a.ts", "type":"blob"}]}, headers=headers)
        elif req.url == raw:
            route.fulfill(body="export const result = 42;", headers=headers)
        elif mode[0] == "pause":
            paused.append(route)
        else:
            route.fulfill(status=404, body="", headers=headers)

    page.context.route("**/*", intercept)
    page.goto(url)
    upload(page, repository())
    button("Save").click()
    keep_source(page)
    expect(button("Saved")).to_be_visible()
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Import Another",exact=True).click()
    assert not requests
    page.locator("#pick-github").click()
    repo.fill("example/fixture")
    button("Analyze Public Repo").click()
    expect(button("Export")).to_be_visible(timeout=16000)
    assert [r.url for r in requests] == [api,tree,raw], [r.url for r in requests]
    for req in requests:
        assert req.method=="GET" and not req.post_data
        assert not {"cookie","authorization","referer"}.intersection(req.all_headers())
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Import Another",exact=True).click()
    mode[0] = "missing"
    page.locator("#pick-github").click()
    repo.fill("example/fixture")
    button("Analyze Public Repo").click()
    expect(page.locator('a[href*="archive/HEAD"]')).to_be_visible()
    button("Limits and privacy").click()
    page.get_by_text("Requests and storage", exact=True).click()
    expect(page.get_by_role("dialog")).to_contain_text("raw.githubusercontent.com")
    strict.check()
    expect(button("Enable offline launch")).to_be_disabled()
    axe(page,"privacy settings")
    page.keyboard.press("Escape")
    expect(repo).to_be_disabled()
    expect(page.locator('a[href^="https:"]')).to_have_count(0)
    page.reload()
    page.locator("#pick-github").click()
    expect(repo).to_be_disabled()
    repo.evaluate("el=>el.form.requestSubmit()")
    upload(page,repository())
    expect(button("Export")).to_be_visible()
    expect(page.locator('a[href^="https:"]')).to_have_count(0)
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Import Another",exact=True).click()
    assert len(requests)==4
    button("Limits and privacy").click()
    strict.uncheck()
    page.keyboard.press("Escape")
    mode[0] = "pause"
    page.locator("#pick-github").click()
    repo.fill("example/fixture")
    with page.expect_request(api):
        button("Analyze Public Repo").click()
    button("Limits and privacy").click()
    strict.check()
    page.keyboard.press("Escape")
    expect(page.get_by_text("Import cancelled.",exact=False).first).to_be_visible()
    assert len(paused)==1
    paused[0].abort()
    assert [r.url for r in traffic if r.url!=url]==[api,tree,raw,api,api]
