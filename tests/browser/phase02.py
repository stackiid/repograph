from retention import keep_source
from ui_controls import pick_choice, open_choices
"""Phase 2 browser checks on the production build under a static subpath."""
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
    files = {
        "lib.ts": "export function twice(value: number){return value+value}",
        "run.ts": """import {twice as double} from './lib';
export function run(input:number) {
  const output=double(input);
  return output;
}
export function useCallback(cb:()=>number){return cb()}
""",
        "Page.tsx": """import React from 'react';
import {Route as LinkRoute} from 'react-router-dom';
import {run} from './run';
export function Page(){const total=run(3); return <LinkRoute path="/orders" element={<p>{total}</p>}/>}
""",
        "pkg/a.py":"from .b import compute as calculate\ncalculate(2)",
        "pkg/b.py":"def compute(value): return value",
        "Job.java":"import tool.Lib; class Job { void run(){ Lib.test(); }}",
        "tool/Lib.java":"package tool; public class Lib {public static void test(){}}",
        "go.mod":"module example/demo",
        "main.go":'package main\nimport "example/demo/tool"\nfunc main(){tool.Test()}',
        "tool/util.go":"package tool\nfunc Test(){}",
        "broken.py":"def broken(:\n    pass"}
    data=io.BytesIO()
    with zipfile.ZipFile(data,"w",zipfile.ZIP_DEFLATED) as archive:
        for name,content in files.items():
            archive.writestr(name,content)
    return {"name":"language-demo.zip","mimeType":"application/zip","buffer":data.getvalue()}


def inspect(browser,url):
    page=browser.new_page(viewport={"width":1440,"height":980}, reduced_motion="reduce")
    page.set_default_timeout(6000)
    requests,errors=[],[]
    page.on("request",lambda request:requests.append(request.url))
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(url)
    upload(page,fixture())
    page.get_by_role("button",name="Toggle right inspector panel").click()
    expect(page.get_by_text("Workspace Overview",exact=True)).to_be_visible()
    page.get_by_role("button",name="Table View",exact=True).click()
    page.get_by_role("row").filter(has_text="Page.tsx").first.click()
    page.get_by_text(re.compile("Framework evidence")).first.click()
    expect(page.get_by_label("Selected module inspector")).to_contain_text("React Router")
    page.get_by_role("button",name=re.compile("React Router.*orders")).click()
    expect(page.get_by_role("dialog")).to_contain_text("LinkRoute")
    page.keyboard.press("Escape")
    page.get_by_role("tab",name="Code").click()
    page.get_by_role("button",name="Symbols",exact=True).click()
    symbols=page.get_by_label("Symbol index",exact=True)
    query=page.get_by_role("searchbox",name="Find a symbol")
    query.fill("no-result")
    expect(symbols).to_contain_text("No matching declarations")
    query.fill("twice")
    summary=symbols.locator("summary").first
    summary.focus()
    page.keyboard.press("Enter")
    expect(symbols).to_contain_text("double")
    axe(page,"symbols and framework evidence")
    for label,path in [("Definition","lib.ts"),("Reference","run.ts")]:
        trigger=symbols.get_by_role("button",name=re.compile("^"+label))
        trigger.click()
        expect(page.get_by_role("dialog")).to_have_accessible_name(re.compile(path))
        page.keyboard.press("Escape")
        expect(trigger).to_be_focused()
    for term in ("compute","test"):
        query.fill(term)
        expect(symbols).to_contain_text("1 refs")
    page.get_by_role("button",name="Calls",exact=True).click()
    calls=page.get_by_label("Static calls",exact=True)
    calls.get_by_role("searchbox").fill("double")
    expect(calls).to_contain_text("1 call site")
    calls.get_by_text(re.compile("Data flow")).first.click()
    expect(calls).to_contain_text("input to value")
    expect(calls).to_contain_text("twice to output")
    calls.get_by_text("Trace a call path",exact=True).click()
    for label, prefix in [("Caller","Page ·"),("Destination","twice ·")]:
        picker=calls.get_by_role("combobox",name=label,exact=True)
        choice=next(t for t in open_choices(picker).all_text_contents() if t.startswith(prefix))
        picker.press("Escape")
        pick_choice(picker, label=choice)
    expect(calls).to_contain_text("2 calls in shortest static path")
    pick_choice(calls.get_by_role("combobox",name="Call confidence"), "unresolved")
    calls.get_by_role("searchbox").fill("")
    expect(calls).to_contain_text("callback")
    axe(page,"call trace")
    if os.getenv("QA_SCREENSHOT"):
        page.screenshot(path=os.environ["QA_SCREENSHOT"])
    page.get_by_role("button",name="Save",exact=True).click()
    keep_source(page)
    expect(page.get_by_text("Saved",exact=True)).to_be_visible()
    page.get_by_role("button",name="Export",exact=True).click()
    exports={}
    for label in ["Download JSON","Architecture Doc"]:
        with page.expect_download() as event:
            page.get_by_role("dialog").get_by_role("button").filter(has_text=label).click()
        exports[label]=Path(event.value.path()).read_text()
    payload=json.loads(exports["Download JSON"])
    assert payload["schemaVersion"]=="1.7.0" and not payload["sourceContents"]
    assert payload["flows"] and payload["references"]
    assert payload["summary"]["parseErrorCount"]==1
    assert all(d["stage"]!="worker" for d in payload["diagnostics"])
    assert "Static calls and data flow" in exports["Architecture Doc"]
    assert "input to value" in exports["Architecture Doc"]
    page.keyboard.press("Escape")
    page.reload()
    page.get_by_role("button",name="Open",exact=True).click()
    page.get_by_role("tab",name="Code").click()
    page.get_by_role("button",name="Calls",exact=True).click()
    expect(calls).to_contain_text("double")
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Import Another",exact=True).click()
    def load_snapshot(content):
        upload(page,{"name":"test.repograph.json","mimeType":"application/json","buffer":content},".json")
    load_snapshot(exports["Download JSON"].encode())
    page.get_by_role("tab",name="Code").click()
    page.get_by_role("button",name="Calls",exact=True).click()
    expect(calls).to_contain_text("Source unavailable")
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Import Another",exact=True).click()
    payload["flows"][0]["callId"]="bogus"
    load_snapshot(json.dumps(payload).encode())
    expect(page.get_by_role("alert")).to_contain_text("invalid data flow")
    load_snapshot((ROOT/"src/test/fixtures/legacy-v1.json").read_bytes())
    page.get_by_role("tab",name="Code").click()
    page.get_by_role("button",name="Symbols",exact=True).click()
    expect(symbols).to_contain_text("Legacy snapshot")
    page.set_viewport_size({"width":390,"height":844})
    page.get_by_role("button",name="Open file tree drawer").click()
    page.get_by_role("tab",name="Search code").click()
    page.get_by_role("button",name="Symbols",exact=True).click()
    expect(page.get_by_role("searchbox",name="Find a symbol")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    print("PASS trace, data flow, uncertainty, report, restore, source-free JSON, malformed links, legacy and mobile")
    assert not errors,errors
    assert not [r for r in requests if urlparse(r).scheme in ("http","https") and not r.startswith(url)]
    print("PASS framework locations, scoped symbols, aliases, definition and reference navigation, keyboard focus and local requests")
    page.close()


def main():
    with tempfile.TemporaryDirectory() as staging:
        subdir=Path(staging,"repograph")
        subdir.mkdir()
        (subdir/"index.html").write_bytes((ROOT/"dist/import/index.html").read_bytes())
        with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=staging)) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            with sync_playwright() as playwright:
                browser=playwright.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
                print("Chromium",browser.version,flush=True)
                inspect(browser,f"http://127.0.0.1:{server.server_port}/repograph/")
                browser.close()
            server.shutdown()


if __name__=="__main__":
    main()
