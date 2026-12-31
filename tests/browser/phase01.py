from retention import keep_source
from ui_controls import pick_choice, decide
"""Serve the single-file build on a subpath and test it in an isolated Chromium profile."""
import functools
import io
import json
import os
import re
import tempfile
import threading
import zipfile
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[2]


def repository(count=3, broken=False):
    data = io.BytesIO()
    with zipfile.ZipFile(data, "w", zipfile.ZIP_DEFLATED) as archive:
        archive.writestr("src/main.ts", 'import { greet } from "./lib";\ngreet();\n')
        archive.writestr("src/lib.ts", 'export function greet() { return "hello"; }')
        archive.writestr("README.md", "# Engineering")
        if broken:
            archive.writestr("src/bad.js", "function {")
        for i in range(3, count):
            archive.writestr(f"src/extra{i}.ts", f"export const value = {i};")
    return {"name": "engineering.zip", "mimeType": "application/zip", "buffer": data.getvalue()}


def upload(page, file, extension=".zip"):
    page.locator(f'input[type=file][accept*="{extension}"]').set_input_files(file)


def axe(page, screen):
    if not os.getenv("AXE_JS"):
        print("axe skipped", screen)
        return
    if not page.evaluate("!!window.axe"):
        page.add_script_tag(path=os.environ["AXE_JS"])
    results = page.evaluate("""async () => (await axe.run(document, {runOnly: {
      type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa']
    }})).violations.map(v => ({rule:v.id,nodes:v.nodes.map(n=>n.target)}))""")
    print("Accessibility", screen, json.dumps(results), flush=True)
    assert not results, screen


def workflows(browser, url):
    context = browser.new_context(viewport={"width": 1400, "height": 950}, reduced_motion="reduce")
    page = context.new_page()
    page.set_default_timeout(4500)
    errors, requests, workers = [], [], []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.on("request", lambda req: requests.append(req.url))
    page.on("worker", lambda worker: workers.append(worker.url))
    page.goto(url)
    axe(page, "landing")
    upload(page, {"name":"bad.zip","mimeType":"application/zip","buffer":b"not a repository"})
    expect(page.get_by_role("alert")).to_contain_text("ZIP")
    upload(page, repository())
    page.get_by_role("button",name="Toggle right inspector panel").click()
    expect(page.get_by_text("Workspace Overview",exact=True)).to_be_visible()
    assert workers
    expect(page.locator(".react-flow__node")).to_have_count(3)
    expect(page.locator(".graph-countdown")).to_have_count(0,timeout=12000)
    page.locator(".react-flow__edge").first.focus()
    page.keyboard.press("Enter")
    expect(page.get_by_label("Relationship evidence inspector")).to_contain_text("inferred")
    page.get_by_role("button",name="Table View",exact=True).click()
    row = page.get_by_role("row").filter(has_text="src/main.ts")
    row.focus()
    page.keyboard.press("Enter")
    expect(page.get_by_label("Selected module inspector")).to_contain_text("main.ts")
    axe(page, "table and inspector")
    page.get_by_role("button",name="Source Preview",exact=True).click()
    expect(page.get_by_role("dialog")).to_contain_text('import { greet }')
    page.keyboard.press("Escape")
    expect(page.get_by_role("button",name="Source Preview",exact=True)).to_be_focused()
    query = page.get_by_role("searchbox").first
    query.fill("state:inferred")
    expect(page.locator("tbody tr")).to_have_count(2)
    query.fill("no-matching-module")
    expect(page.locator("tbody tr")).to_have_count(0)
    query.fill("")
    page.get_by_role("tab",name="Code").click()
    page.locator("aside input").first.fill("greet")
    expect(page.get_by_role("button").filter(has_text='export function greet')).to_be_visible()
    page.get_by_role("tab",name="Path").click()
    selects = page.locator('aside [role="combobox"]')
    pick_choice(selects.nth(0), "src/main.ts")
    pick_choice(selects.nth(1), "src/lib.ts")
    expect(page.get_by_text(re.compile("Shortest Path Found"))).to_be_visible()
    page.get_by_role("button",name="Save",exact=True).click()
    keep_source(page)
    expect(page.get_by_text("Saved",exact=True)).to_be_visible()
    page.get_by_role("button",name="Export",exact=True).click()
    exports = {}
    for label, token in [("Download JSON","schemaVersion"),("Export SVG","<svg"),(".mmd","flowchart LR"),("Edge Inventory","source_file"),("Architecture Doc","Relationship evidence")]:
        with page.expect_download() as download:
            page.get_by_role("dialog").get_by_role("button").filter(has_text=label).click()
        exports[label] = Path(download.value.path()).read_text()
        assert token in exports[label]
    graph = json.loads(exports["Download JSON"])
    assert len(graph["nodes"]) == 3 and len(graph["edges"]) == 1 and graph["sourceContents"] == {}
    assert all(d["stage"] != "worker" for d in graph["diagnostics"])
    page.keyboard.press("Escape")
    page.reload()
    page.get_by_role("button",name="Open",exact=True).click()
    expect(page.get_by_text("engineering",exact=True)).to_be_visible()
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Import Another",exact=True).click()
    upload(page,{"name":"graph.repograph.json","mimeType":"application/json","buffer":json.dumps(graph).encode()},".json")
    expect(page.locator(".react-flow__node")).to_have_count(3)
    expect(page.locator(".graph-countdown")).to_have_count(0,timeout=12000)
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Import Another",exact=True).click()
    upload(page,{"name":"invalid.json","mimeType":"application/json","buffer":b'{"schemaVersion":"1.0.0","nodes":[{}]}' },".json")
    expect(page.get_by_role("alert")).to_contain_text("snapshot")
    page.locator("#pick-saved").click()
    page.get_by_role("button",name="Delete saved workspace engineering").click()
    decide(page, False, "Delete saved project")
    expect(page.get_by_role("button",name="Open",exact=True)).to_be_visible()
    page.get_by_role("button",name="Delete saved workspace engineering").click()
    decide(page, True, "Delete saved project")
    expect(page.get_by_role("button",name="Open",exact=True)).to_have_count(0)
    assert not errors, errors
    external = [u for u in requests if urlparse(u).scheme in ("http","https") and not u.startswith(url)]
    assert not external, external
    context.close()
    print("PASS ZIP rejection, worker, graph, edge, keyboard table, source, filters, search, paths, save/reload, five downloads, snapshot import, delete and local network.")


def recovery(browser, url):
    page = browser.new_page(viewport={"width": 1366, "height": 900}, reduced_motion="reduce")
    page.set_default_timeout(5000)
    page.goto(url)
    page.get_by_role("button", name="Limits and privacy").click()
    page.get_by_label(re.compile("Strict Local-Only Mode")).check()
    page.keyboard.press("Escape")
    expect(page.get_by_role("button", name="Limits and privacy")).to_be_focused()
    page.reload()
    page.locator("#pick-github").click()
    expect(page.locator("#github-repo-url")).to_be_disabled()
    expect(page.get_by_role("button",name="Analyze Public Repo",exact=True)).to_be_disabled()
    page.locator("#pick-zip").click()
    upload(page, repository(1200))
    page.get_by_role("button", name="Cancel", exact=True).click()
    expect(page.get_by_role("alert")).to_contain_text("cancelled")
    upload(page, repository(broken=True))
    expect(page.locator(".react-flow__node")).to_have_count(4)
    page.get_by_role("tab", name=re.compile("Health")).click()
    expect(page.get_by_text(re.compile("AST parser failed"))).to_be_visible()
    page.get_by_role("button", name="Save",exact=True).click()
    keep_source(page)
    expect(page.get_by_text("Saved",exact=True)).to_be_visible()
    page.evaluate("""async () => {
      await new Promise((resolve,reject)=>{
        const request = indexedDB.open('repograph_local_db',1);
        request.onsuccess=()=>{
          const db=request.result, tx=db.transaction('workspaces','readwrite');
          tx.objectStore('workspaces').put({id:'corrupt',graph:{schemaVersion:"1.0.0"}});
          tx.oncomplete=()=>{db.close();resolve()};tx.onabort=reject;
        }; request.onerror=reject;
      })
    }""")
    page.reload()
    expect(page.get_by_role("alert")).to_contain_text("could not be validated")
    expect(page.get_by_role("button",name="Open",exact=True)).to_be_visible()
    page.get_by_role("button", name="Limits and privacy").click()
    page.get_by_role("button",name="Clear Local Data").click()
    decide(page, True, "Clear local data")
    expect(page.get_by_text("Cleared!",exact=True)).to_be_visible()
    page.reload()
    expect(page.get_by_role("button",name="Open",exact=True)).to_have_count(0)
    page.add_init_script("Object.defineProperty(window, 'Worker', { value: undefined });")
    page.reload()
    upload(page, repository())
    page.get_by_role("tab",name=re.compile("Health")).click()
    page.get_by_text(re.compile("Analysis diagnostics")).click()
    expect(page.get_by_text(re.compile("worker was unavailable"))).to_be_visible()
    page.evaluate("""() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function(...args) {
        const req = put.apply(this,args);
        this.transaction.abort();
        return req;
      };
    }""")
    page.get_by_role("button",name="Save",exact=True).click()
    keep_source(page)
    expect(page.get_by_role("alert")).to_contain_text("transaction failed")
    expect(page.get_by_text("Saved",exact=True)).to_have_count(0)
    page.add_init_script("Object.defineProperty(window, 'indexedDB', { value: undefined });")
    page.reload()
    expect(page.get_by_role("alert")).to_contain_text("IndexedDB is unavailable")
    page.close()
    print("PASS cancellation and retry, local-only preference, partial analysis, corrupt storage, clear, worker fallback, transaction abort and unavailable storage.")


def mobile_smoke(browser, url):
    page = browser.new_page(viewport={"width":390,"height":844}, reduced_motion="reduce")
    page.set_default_timeout(5000)
    page.goto(url)
    expect(page.get_by_role("button",name="Choose ZIP file")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.context.set_offline(True)
    upload(page,repository())
    page.get_by_role("button",name="Open file tree drawer").click()
    expect(page.get_by_role("tab",name="Files")).to_be_visible()
    page.keyboard.press("Escape")
    expect(page.get_by_role("tab",name="Files")).to_have_count(0)
    page.close()
    print("PASS mobile landing, offline local import after page load, drawer and Escape.")


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    with tempfile.TemporaryDirectory() as staging:
        subdir = Path(staging, "repograph")
        subdir.mkdir()
        (subdir/"index.html").write_bytes((ROOT/"dist/import/index.html").read_bytes())
        with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=staging)) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            with sync_playwright() as p:
                browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
                print("Chromium",browser.version,flush=True)
                workflows(browser,f"http://127.0.0.1:{server.server_port}/repograph/")
                recovery(browser,f"http://127.0.0.1:{server.server_port}/repograph/")
                mobile_smoke(browser,f"http://127.0.0.1:{server.server_port}/repograph/")
                browser.close()
            server.shutdown()


if __name__ == "__main__":
    main()
