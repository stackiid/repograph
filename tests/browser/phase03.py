from retention import keep_source
"""Exercise the architecture views and project-specific policy on the single-file build."""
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


def fixture():
    sources = {
        "src/main.ts": "import './ui/view';",
        "src/ui/view.ts": "import '../data/io';\nimport './missing';\nif(a)if(b)if(c)if(d) run();",
        "src/data/io.ts": "import '../ui/view';\nexport function load(){return 3}",
        "src/domain/order.ts": "export function total(){return 1}",
        "src/data/cache.ts": "import './io'",
        "src/test.py": "def f():\n    return 2",
        "README.md": "# Fixtures"
    }
    data = io.BytesIO()
    with zipfile.ZipFile(data, "w", zipfile.ZIP_DEFLATED) as archive:
        for name, text in sources.items():
            archive.writestr(name, text)
    return {"name":"orders.zip","mimeType":"application/zip","buffer":data.getvalue()}


def check(browser, url):
    page = browser.new_page(viewport={"width":1440,"height":950}, reduced_motion="reduce")
    page.set_default_timeout(6000)
    errors, requests = [], []
    page.on("pageerror",lambda error: errors.append(str(error)))
    page.on("request",lambda request: requests.append(request.url))
    page.goto(url)
    upload(page, fixture())
    dialog = page.get_by_role("dialog",name="Architecture health")
    button = lambda name: dialog.get_by_role("button",name=name,exact=True)
    open_dashboard = page.get_by_role("button",name="More",exact=True)
    architecture=page.get_by_role("menuitem",name="Architecture health",exact=True)
    def capture(state):
        if os.getenv("QA_DIR"):
            page.screenshot(path=str(Path(os.environ["QA_DIR"])/("phase3-"+state+".png")))
    expect(open_dashboard).to_be_visible()
    open_dashboard.focus()
    page.keyboard.press("Enter")
    expect(architecture).to_be_visible()
    architecture.press("Enter")
    expect(dialog).to_contain_text("Language distribution")
    expect(dialog).to_contain_text("maximum nesting 4")
    capture("overview")
    axe(page,"architecture dashboard")
    button("Cycles").click()
    expect(dialog).to_contain_text("src/data/io.ts → src/ui/view.ts → src/data/io.ts")
    button("Trace loop").last.click()
    expect(dialog).to_contain_text("src/ui/view.ts → src/data/io.ts → src/ui/view.ts")
    button("src/ui/view.ts").click()
    expect(dialog).to_contain_text("Dependency depth · 1")
    expect(dialog).to_contain_text("Folder cohesion")
    expect(dialog).to_contain_text("4 decisions")
    button("Findings").click()
    expect(dialog).to_contain_text("total")
    expect(dialog).to_contain_text("./missing")
    button("Rules").click()
    editor=dialog.get_by_label("Rules JSON")
    editor.fill('{"version":1,"version":2}')
    expect(dialog.get_by_role("alert")).to_contain_text("Duplicate")
    expect(button("Apply rules")).to_be_disabled()
    button("Layer preset").click()
    button("Preview rules").click()
    expect(dialog).to_contain_text("2 rule findings")
    button("Add src/data/io.ts").click()
    expect(button("Apply rules")).to_be_disabled()
    draft=json.loads(editor.input_value())
    draft["owners"]=[{"name":"Frontend","paths":["src/ui/"],"allow":None,"deny":["Storage"]},
                     {"name":"Storage","paths":["src/data/"],"allow":None,"deny":[]}]
    editor.fill(json.dumps(draft,indent=2))
    button("Preview rules").click()
    expect(dialog).to_contain_text("3 rule findings")
    dialog.get_by_role("button",name=re.compile("view.ts .*io.ts")).first.click()
    expect(dialog).to_contain_text("L1:1 · import")
    expect(button("Apply rules")).to_be_enabled()
    capture("rules")
    axe(page,"rule editor and preview")
    with page.expect_download() as event:
        button("Export rules").click()
    raw=Path(event.value.path()).read_bytes()
    assert json.loads(raw)==draft
    button("Empty draft").click()
    file=dialog.get_by_label("Import rules")
    file.set_input_files({"name":"bad.json","mimeType":"application/json","buffer":b"{}"})
    expect(dialog.get_by_role("alert")).to_contain_text("Invalid rule schema")
    expect(button("Apply rules")).to_be_disabled()
    file.set_input_files({"name":"valid.json","mimeType":"application/json","buffer":raw})
    expect(dialog).to_contain_text("Rules imported")
    button("Preview rules").click()
    button("Apply rules").click()
    expect(dialog).to_contain_text("Rules applied")
    button("Risk map").click()
    expect(dialog).to_contain_text("5 of 5 review signals")
    capture("risk")
    axe(page,"dependency risk map")
    button("Inspect metrics and edges →").click()
    expect(dialog).to_contain_text("src/data/io.ts → src/ui/view.ts")
    button("Findings").click()
    dialog.get_by_role("button",name=re.compile("view.ts .*io.ts")).first.click()
    expect(page.get_by_label("Relationship evidence inspector")).to_contain_text("src/data/io.ts")
    page.get_by_role("button",name="Save",exact=True).click()
    keep_source(page)
    expect(page.get_by_role("button",name="Saved",exact=True)).to_be_visible()
    page.reload()
    page.get_by_role("button",name="Open",exact=True).click()
    open_dashboard.click()
    architecture.click()
    button("Rules").click()
    assert json.loads(editor.input_value())==draft
    button("Findings").click()
    expect(dialog).to_contain_text("3 rule findings")
    page.keyboard.press("Escape")
    expect(open_dashboard).to_be_focused()
    page.get_by_role("button",name="Export",exact=True).click()
    exports={}
    for label in ["Download JSON","Architecture Doc"]:
        with page.expect_download() as event:
            page.get_by_role("dialog").get_by_role("button").filter(has_text=label).click()
        exports[label]=Path(event.value.path()).read_text()
    graph=json.loads(exports["Download JSON"])
    assert graph["rules"]==draft and not graph["sourceContents"]
    assert "3 findings" in exports["Architecture Doc"] and "Closed path" in exports["Architecture Doc"]
    page.keyboard.press("Escape")
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Import Another",exact=True).click()
    upload(page,{"name":"orders.json","mimeType":"application/json","buffer":exports["Download JSON"].encode()},".json")
    page.set_viewport_size({"width":390,"height":844})
    open_dashboard.click()
    architecture.click()
    button("Risk map").click()
    expect(dialog).to_contain_text("5 of 5 review signals")
    capture("mobile")
    for screen in ["Overview","Cycles","Findings","Rules","Risk map","Metrics"]:
        button(screen).click()
        assert dialog.evaluate("(e)=>e.scrollWidth<=e.clientWidth && Array.from(e.querySelectorAll('.ar-body:not([hidden])')).every(b=>b.scrollWidth<=b.clientWidth+1)"), screen
    expect(dialog).to_contain_text("Source unavailable")
    page.keyboard.press("Escape")
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Import Another",exact=True).click()
    def import_snapshot(obj):
        upload(page,{"name":"check.json","mimeType":"application/json","buffer":json.dumps(obj).encode()},".json")
    graph["rules"]["entries"]=["missing.ts"]
    import_snapshot(graph)
    expect(page.get_by_role("alert")).to_contain_text("Entry must match")
    graph["rules"]={"version":1,"entries":None,"layers":[],"owners":[],"exclude":[],"exceptions":[]}
    for key in ["nodes","edges","references","flows","cycles","excludedEntries","diagnostics","unresolvedImports","secretFindings"]:
        graph[key]=[]
    for k in graph["summary"]:
        if k!="timings":
            graph["summary"][k]={} if k=="languageBreakdown" else 0
    import_snapshot(graph)
    open_dashboard.click()
    architecture.click()
    expect(dialog).to_contain_text("No files in this project")
    print("PASS invalid policy recovery and empty dashboard")
    assert not errors,errors
    assert not [r for r in requests if urlparse(r).scheme in ("http","https") and not r.startswith(url)]
    print("PASS dashboard, closed paths, depth, complexity, candidate and rule evidence, risk, invalid import, stale preview, editor, saved rules, download, mobile and local requests")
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
