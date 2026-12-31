from retention import keep_source
from ui_controls import decide
"""Exercise the generated worker at a subpath with two verified HTML revisions."""
import hashlib
from phase01 import upload, repository, expect, axe


def check_offline(page,url,target):
    button=lambda name:page.get_by_role("button",name=name,exact=True)
    settings=lambda:button("Limits and privacy").click()
    panel=page.get_by_role("region",name="Offline launch")
    esc=lambda:page.keyboard.press("Escape")
    manifest=lambda:sorted(page.evaluate("""async()=>Promise.all((await caches.keys()).map(async name=>
      [name,(await (await caches.open(name)).keys()).map(r=>r.url)]))"""),key=lambda row:row[0]!="unrelated-app")
    installed=lambda:page.evaluate("async()=> (await navigator.serviceWorker.getRegistrations()).map(r=>r.scope)")
    html=target/"import/index.html"
    script=target/"repograph-sw.js"
    digest=hashlib.sha256(html.read_bytes()).hexdigest()
    assert digest in script.read_text()
    page.goto(url+"import/")
    settings()
    expect(panel).to_contain_text("Offline launch is off")
    assert not manifest() and not installed()
    page.evaluate("()=>caches.open('unrelated-app')")
    button("Enable offline launch").click()
    expect(panel).to_contain_text("Offline launch is ready",timeout=30000)
    assert installed()==[url]
    rows=manifest()
    assert len(rows)==2 and sorted(rows[1][1])==[url+"import/index.html",url+"index.html"] and rows[1][0].endswith(digest), rows
    axe(page,"offline controls")
    esc()
    upload(page,repository())
    button("Save").click()
    keep_source(page)
    expect(button("Saved")).to_be_visible()
    assert manifest()==rows
    page.context.set_offline(True)
    second=page.context.new_page()
    response=second.goto(url+"import/index.html")
    assert response.from_service_worker
    second.get_by_role("button",name="Open",exact=True).click()
    expect(second.get_by_role("button",name="Export",exact=True)).to_be_visible()
    second.close()
    page.reload()
    expect(button("Open")).to_be_visible()
    page.context.set_offline(False)
    print("PASS opt-in install, asset-only cache, cold offline navigation and local project reopen",flush=True)
    settings()
    # A broken deployment must leave its predecessor available.
    old=script.read_text()
    script.write_text(old.replace(digest,"0"*64))
    button("Update offline copy").click()
    expect(panel.get_by_role("alert")).to_be_visible(timeout=30000)
    assert manifest()==rows
    newer=html.read_bytes().replace(b"</head>",b'<meta name="revision" content="two"></head>')
    newhash=hashlib.sha256(newer).hexdigest()
    assert newhash!=digest
    html.write_bytes(newer)
    script.write_text(old.replace(digest,newhash))
    button("Update offline copy").click()
    expect(panel).to_contain_text("Offline launch is ready",timeout=30000)
    assert page.evaluate("async()=>navigator.serviceWorker.controller===(await navigator.serviceWorker.ready).active")
    homehash=hashlib.sha256((target/"index.html").read_bytes()).hexdigest()
    updated=manifest()
    assert len(updated)==2 and updated[1][0].endswith(homehash+":"+newhash) and rows[1][0] not in dict(updated),updated
    page.context.set_offline(True)
    page.reload()
    expect(page.locator('meta[name=revision]')).to_have_attribute("content","two")
    page.evaluate("""async ([name,urls])=>{
      const cache=await caches.open(name);
      await cache.put(urls.find(u=>u.endsWith("/import/index.html")),new Response('<h1>Damaged</h1>',{headers:{'Content-Type':'text/html'}}))
    }""",updated[1])
    response=page.reload()
    assert response.status==503
    expect(page.locator("body")).to_contain_text("missing or damaged")
    page.context.set_offline(False)
    page.goto(url+"import/")
    settings()
    button("Repair offline copy").click()
    expect(panel).to_contain_text("Offline launch is ready",timeout=30000)
    button("Clear offline cache").click()
    decide(page, False, "Clear offline cache")
    assert len(manifest())==2
    button("Clear offline cache").click()
    decide(page, True, "Clear offline cache")
    expect(panel).to_contain_text("Offline launch is off")
    assert not installed() and manifest()==[["unrelated-app",[]]], manifest()
    esc()
    expect(button("Open")).to_be_visible()
    page.evaluate("()=>Object.defineProperty(window,'isSecureContext',{value:false,configurable:true})")
    settings()
    expect(panel).to_contain_text("Offline launch requires HTTPS or localhost")
    expect(button("Enable offline launch")).to_have_count(0)
    print("PASS failed update rollback, changed build, rejected stale bytes, repair and scoped removal",flush=True)
