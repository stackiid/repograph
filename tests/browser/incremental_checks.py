from retention import keep_source
"""Compare worker revisions with independent full imports."""
import io
import json
import zipfile
from pathlib import Path
from phase01 import repository,upload,expect,axe


def revision():
    out = io.BytesIO()
    with zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED) as a:
        a.writestr("src/main.ts",'import { greet } from "./lib";\ngreet();\n')
        a.writestr("src/lib.ts",'import "./main"; export function greet() { return "world"; }')
        a.writestr("added.ts",'export const count=1')
    return {"name":"engineering.zip","mimeType":"application/zip","buffer":out.getvalue()}


def check_incremental(page,url):
    page.goto(url)
    btn=lambda name:page.get_by_role("button",name=name,exact=True)
    dialog=page.get_by_role("dialog",name="Update ZIP")
    select=lambda value:dialog.locator("input[type=file]").set_input_files(value)
    def graph():
        btn("Export").click()
        with page.expect_download() as d:
            btn("Download JSON").click()
        data=json.loads(Path(d.value.path()).read_bytes())
        page.keyboard.press("Escape")
        return data
    def content(data):
        data.pop("id")
        data.pop("analyzedAt")
        data["summary"].pop("timings")
        return data
    upload(page,repository())
    original=graph()
    btn("Update ZIP").click()
    select(revision())
    expect(dialog).to_contain_text("Reused 1 parser result · Parsed 2 files")
    axe(page,"update ZIP")
    btn("Close").click()
    revised=graph()
    assert revised["id"]==original["id"] and len(revised["cycles"])==1
    btn("Update ZIP").click()
    select({"name":"bad.zip","mimeType":"application/zip","buffer":b"bad"})
    expect(dialog.get_by_role("alert")).to_contain_text("previous analysis")
    btn("Close").click()
    assert graph()==revised
    btn("Save").click()
    keep_source(page)
    expect(btn("Saved")).to_be_visible()
    page.reload()
    btn("Open").click()
    btn("Update ZIP").click()
    select(revision())
    expect(dialog).to_contain_text("Full analysis")
    select(repository(1200))
    btn("Cancel update").click()
    expect(dialog).to_contain_text("cancelled")
    btn("Close").click()
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Import Another",exact=True).click()
    upload(page,revision())
    assert content(graph())==content(revised)
    print("PASS worker parser reuse, identity, invalid archive, cold restart, cancellation and full parity",flush=True)
