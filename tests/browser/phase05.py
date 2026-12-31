from retention import keep_source
from ui_controls import pick_choice
"""Phase 5 source, inspection, comparison and keyboard tests against a production subpath."""
import functools
import io
import json
import os
import re
import tempfile
import threading
import zipfile
from pathlib import Path
from urllib.parse import urlparse
from phase01 import Handler, ROOT, upload, expect, sync_playwright, ThreadingHTTPServer, axe


def fixture(old=False):
    sources = {
        "lib.ts": "export function value(n){return n+1}" if old else "export function value(n,m){return n+m}",
        "Card.tsx": "import {value as get} from './lib';\nexport function Card(){return <p>{get(2,3)}</p>}",
        "main.tsx": """import {Card} from './Card';
import {Route} from 'react-router-dom';
import {createContext,useContext} from 'react';
const Theme=createContext('blue');
export function Home(){useContext(Theme);return <Theme.Provider><Route path="/home" element={<Card title="Card" {...other}/>} /></Theme.Provider>}""",
        "Card.spec.tsx": "import {Card} from './Card';\nCard()",
        "missing.ts": "import './lost';\nnotKnown()",
        "late.ts": "// empty\n"*4100+'export const finalLabel="<img src=x onerror=alert(99)>";\n// close',
        "hostile.html": '<script>window.unsafe=true</script><img src="//example.invalid/x" onerror="alert(1)">',
        "image.png": b"\x89PNG\0img",
        "long.txt": "a"*9500+"tail",
        "former.md" if old else "current.md": "Identical documentation",
    }
    if old:
        sources["legacy.ts"]="export function legacy(){}"
    else:
        sources["new.ts"]="import './lib';export const version=2"
    data = io.BytesIO()
    with zipfile.ZipFile(data, "w", zipfile.ZIP_DEFLATED) as archive:
        for path, text in sources.items():
            archive.writestr(path, text)
    return {"name":"original.zip" if old else "updated.zip","mimeType":"application/zip","buffer":data.getvalue()}


def check(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":950},reduced_motion="reduce")
    page.set_default_timeout(6500)
    requests,errors,dialogs,workers=[],[],[],[]
    page.on("request",lambda r:requests.append(r.url))
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("dialog",lambda d:(dialogs.append(d.message),d.dismiss()))
    page.on("worker",lambda w:workers.append(w.url))
    page.emulate_media(color_scheme="dark")
    page.goto(url)
    upload(page,fixture(True))
    btn=lambda n:page.get_by_role("button",name=n,exact=True)
    press=page.keyboard.press
    btn("Save").click()
    keep_source(page)
    expect(btn("Saved")).to_be_visible()
    btn("Export").click()
    export=page.get_by_role("dialog")
    export.get_by_role("checkbox").check()
    with page.expect_download() as event:
        export.get_by_role("button").filter(has_text="Download JSON").click()
    payload=Path(event.value.path()).read_bytes()
    assert "lib.ts" in json.loads(payload)["sourceContents"]
    press("Escape")
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Import Another",exact=True).click()
    upload(page,fixture())
    btn("Table View").click()
    source=page.get_by_role("dialog",name=re.compile("Read-only source"))
    def preview(path):
        page.get_by_role("row").filter(has_text=path).first.click()
        btn("Source Preview").click()
        expect(source).to_be_visible()
    preview("hostile.html")
    expect(source).to_contain_text("<script>")
    expect(source.locator("img,script,iframe")).to_have_count(0)
    assert not page.evaluate("Boolean(window.unsafe)")
    press("Escape")
    preview("long.txt")
    source.get_by_role("button",name="Next part").click()
    expect(source).to_contain_text("tail")
    lines=source.get_by_role("region",name=re.compile("Source lines"))
    expect(lines).to_be_focused()
    source.get_by_role("button",name="Previous part").click()
    expect(lines).to_be_focused()
    expect(source).not_to_contain_text("tail")
    source.get_by_role("button",name="Next part").click()
    expect(lines).to_be_focused()
    press("Escape")
    expect(source).not_to_be_visible()
    preview("late.ts")
    source.get_by_text(re.compile("^Outline")).click()
    source.get_by_role("button",name=re.compile("finalLabel")).click()
    expect(source.locator('[aria-current="location"]')).to_contain_text("finalLabel")
    expect(source.locator(".syntax-keyword")).to_have_text(["export","const"])
    assert source.locator("pre").count()<=80
    region=source.get_by_role("region",name=re.compile("Source lines"))
    region.focus()
    press("ArrowDown")
    expect(source.locator('[aria-current="location"]')).to_contain_text("close")
    source.get_by_role("spinbutton").fill("2")
    press("Enter")
    expect(source.locator('[aria-current="location"] button')).to_have_text("2")
    region.focus()
    press("PageDown")
    expect(source.locator('[aria-current="location"] button')).to_have_text("3002")
    source.get_by_role("button",name="Previous page").click()
    expect(region).to_be_focused()
    expect(source.locator('[aria-current="location"] button')).to_have_text("1")
    axe(page,"paged source")
    press("Escape")
    expect(btn("Source Preview")).to_be_focused()
    preview("Card.tsx")
    source.get_by_label("Select line 2",exact=True).click()
    source.get_by_text(re.compile("^Definitions and references")).click()
    source.get_by_role("button",name=re.compile("Definition value")).click()
    expect(source).to_have_accessible_name(re.compile("lib.ts"))
    source.get_by_role("button",name=re.compile("Reference get")).click()
    expect(source).to_have_accessible_name(re.compile("Card.tsx"))
    press("Escape")
    print("PASS inert hostile text, long line, late outline, keyboard paging, reference and definition",flush=True)
    page.get_by_role("tab",name="Code").click()
    search=page.get_by_role("region",name="Project search")
    field=search.get_by_role("searchbox")
    mode=search.get_by_role("combobox")
    pick_choice(mode, "regex")
    field.fill("(x+)+")
    expect(search.get_by_role("alert")).to_contain_text("Unsupported")
    field.fill("^export\\s+function")
    expect(search.get_by_role("status")).to_contain_text("3 matching lines")
    # A short query can finish during Playwright's actionability polling.
    # Click the actual cancel control as soon as the pending state is painted.
    search.evaluate("""root=>{
        const observer=new MutationObserver(()=>{
            const cancel=[...root.querySelectorAll("button")].find(b=>b.textContent.trim()==="Cancel search")
            if(cancel){observer.disconnect();cancel.click()}
        })
        observer.observe(root,{childList:true,subtree:true})
    }""")
    field.fill("LOOK_FOR_ME")
    expect(search).to_contain_text("Search cancelled")
    search.get_by_role("button",name="Search again").click()
    expect(search).to_contain_text("0 matching lines")
    pick_choice(mode, "identifier")
    field.fill("value")
    expect(search).to_contain_text("1 identifier occurrence")
    expect(search.get_by_role("button").filter(has_text="lib.ts")).to_be_visible()
    pick_choice(mode, "filename")
    field.fill("Card.spec")
    expect(search).to_contain_text("1 file path")
    field.fill("image.png")
    expect(search).to_contain_text("0 file paths")
    pick_choice(mode, "source")
    field.fill("finalLabel")
    search.get_by_role("button").filter(has_text="late.ts").click()
    expect(source.locator('[aria-current="location"]')).to_contain_text("finalLabel")
    press("Escape")
    btn("Symbols").click()
    page.get_by_role("searchbox",name="Find a symbol").fill("notKnown")
    page.get_by_text(re.compile("Unresolved and unsupported")).click()
    expect(page.get_by_label("Symbol index")).to_contain_text("unresolved-symbol")
    print("PASS regex, cancellation, identifier and path modes, excluded binary, source jump and unresolved sites",flush=True)
    panel=page.get_by_role("dialog",name="Project insights")
    action=lambda n:panel.get_by_role("button",name=n,exact=True)
    focus=panel.get_by_role("combobox",name="Focus file")
    btn("Insights").focus()
    press("Enter")
    expect(action("Overview")).to_be_focused()
    action("Impact").focus()
    press("Enter")
    expect(action("Impact")).to_be_focused()
    pick_choice(focus, "lib.ts")
    expect(panel).to_contain_text("Direct dependents (2)")
    expect(panel).to_contain_text("Transitive dependents (2)")
    panel.locator("summary").first.click()
    expect(panel).to_contain_text("Card.tsx uses lib.ts")
    expect(panel).to_contain_text("Definition of value")
    expect(panel).to_contain_text("Card.spec.tsx")
    axe(page,"change impact")
    action("Routes").click()
    expect(panel).to_contain_text("Route evidence (1)")
    expect(panel).to_contain_text("/home")
    loc=panel.get_by_role("button",name=re.compile("Source .*L5")).first
    loc.click()
    expect(source.locator('[aria-current="location"]')).to_contain_text("Theme.Provider")
    press("Escape")
    expect(loc).to_be_focused()
    action("Components").click()
    pick_choice(focus, "main.tsx")
    expect(panel).to_contain_text("Explicit props: title")
    expect(panel).to_contain_text("Spread values are unknown")
    expect(panel).to_contain_text("Consumer")
    pick_choice(focus, "Card.tsx")
    expect(panel).to_contain_text("Consumers in other files (1)")
    axe(page,"component evidence")
    action("Tests").click()
    expect(panel).to_contain_text("Related test candidates (1)")
    expect(panel).to_contain_text("Direct import")
    pick_choice(focus, "Card.spec.tsx")
    expect(panel).to_contain_text("Source candidates for this test (1)")
    print("PASS impact, route, component and test navigation",flush=True)
    action("Compare").click()
    def put(label,raw):
        panel.get_by_label(label+" JSON",exact=True).set_input_files({"name":"snapshot.json","mimeType":"application/json","buffer":raw})
    put("After",b'{"schemaVersion":"99.0.0"}')
    action("Compare snapshots").click()
    expect(panel.get_by_role("alert")).to_contain_text("unsupported schema")
    pick_choice(panel.get_by_role("combobox",name="After",exact=True), "active")
    before=panel.get_by_role("combobox",name="Before",exact=True)
    pick_choice(before, index=2)
    action("Compare snapshots").click()
    expect(panel).to_contain_text("Comparison complete")
    expect(panel).to_contain_text("Possible renames (1)")
    pick_choice(before, "json")
    put("Before",payload)
    action("Compare snapshots").click()
    expect(panel).to_contain_text("Comparison complete")
    expect(panel).to_contain_text("Added files (2)")
    expect(panel).to_contain_text("Changed symbols (1)")
    expect(panel).to_contain_text("Added relationships (1)")
    panel.get_by_text("Possible renames (1)",exact=True).click()
    expect(panel).to_contain_text("former.md to current.md")
    assert len(workers)>=5
    axe(page,"snapshot comparison")
    # Model a pending response, then an environment where a worker cannot start.
    page.evaluate("""() => {
        window.nativeWorker = window.Worker;
        window.Worker = class {
            postMessage() {}
            terminate() { window.stoppedComparison = true; }
        };
    }""")
    action("Compare snapshots").click()
    action("Cancel comparison").click()
    expect(panel).to_contain_text("Comparison cancelled")
    assert page.evaluate("window.stoppedComparison")
    expect(panel).not_to_contain_text("Possible renames (1)")
    page.evaluate("() => {window.Worker = class { constructor(){throw Error('Unavailable')} }}")
    action("Compare snapshots").click()
    expect(panel).to_contain_text("Comparison complete")
    expect(panel).to_contain_text("Changed symbols (1)")
    page.evaluate("() => { window.Worker = window.nativeWorker }")
    print("PASS pending comparison cancellation and worker fallback",flush=True)
    press("Escape")
    expect(btn("Insights")).to_be_focused()
    print("PASS saved and uploaded comparisons, version rejection, file, symbol, edge and move evidence",flush=True)
    page.set_viewport_size({"width":375,"height":745})
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Switch to light theme",exact=True).click()
    btn("Insights").click()
    for view in ["Compare","Routes","Components","Tests","Impact"]:
        action(view).click()
        assert panel.evaluate("d=>d.scrollWidth<=d.clientWidth+1&&d.querySelector('section').scrollWidth<=d.querySelector('section').clientWidth+1"),view
    axe(page,"mobile light insights")
    press("Escape")
    btn("Open file tree drawer").click()
    page.get_by_role("tab",name="Code").click()
    field.fill("finalLabel")
    search.get_by_role("button").filter(has_text="late.ts").click()
    expect(source.locator('[aria-current="location"]')).to_contain_text("finalLabel")
    assert source.evaluate("d=>d.scrollWidth<=d.clientWidth+1")
    axe(page,"mobile light source")
    press("Escape")
    assert not dialogs,dialogs
    assert not errors,errors
    assert not [u for u in requests if urlparse(u).scheme in ("http","https") and not u.startswith(url)],requests
    print("PASS mobile, light theme, offline-safe rendering and local network checks")
    page.close()


def main():
    with tempfile.TemporaryDirectory() as staging:
        subdir=Path(staging,"repograph")
        subdir.mkdir()
        (subdir/"index.html").write_bytes((ROOT/"dist/import/index.html").read_bytes())
        with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=staging)) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            with sync_playwright() as pw:
                browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
                print("Chromium",browser.version,flush=True)
                check(browser,f"http://127.0.0.1:{server.server_port}/repograph/")
                browser.close()
            server.shutdown()


if __name__=="__main__":
    main()
