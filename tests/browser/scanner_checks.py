import io
import re
import zipfile
import json
from pathlib import Path
from phase01 import expect, upload


def synthetic():
    key="ghp_"+"7b".join(["az90"]*8)
    data=io.BytesIO()
    with zipfile.ZipFile(data,"w",zipfile.ZIP_DEFLATED) as z:
        z.writestr("src/local.ts","export const secret_key = '"+key+"';\n")
        z.writestr("fixtures/copy.env","access_token="+key)
    return key,{"name":"private-sample.zip","mimeType":"application/zip","buffer":data.getvalue()}


def scanner(page,url,traffic):
    button=lambda label:page.get_by_role("button",name=label,exact=True)
    key,fixture=synthetic()
    logs=[]
    page.on("console",lambda m:logs.append(m.text))
    page.goto(url)
    button("Limits and privacy").click()
    box=page.get_by_role("textbox",name="Scanner exclusions",exact=True)
    box.fill("../invalid")
    expect(page.get_by_text("Invalid exclusions.",exact=False)).to_be_visible()
    box.fill("fixtures/")
    page.keyboard.press("Escape")
    page.reload()
    upload(page,fixture)
    page.locator('[role="tab"],[role="alert"]').first.wait_for()
    assert page.get_by_role("tab").count(),page.get_by_role("alert").all_inner_texts()
    page.get_by_role("tab",name=re.compile("Health")).click()
    expect(page.get_by_text("Secret Pattern Candidates (1)",exact=False)).to_be_visible()
    page.get_by_text("GitHub Token",exact=False).first.click()
    expect(page.get_by_role("dialog")).to_be_visible()
    assert key not in page.content()
    page.keyboard.press("Escape")
    button("Export").click()
    with page.expect_download() as event:
        button("Download JSON").click()
    raw=Path(event.value.path()).read_bytes()
    data=json.loads(raw)
    assert data["sourceContents"]=={} and key.encode() not in raw
    assert len(data["secretFindings"])==1 and len(data["nodes"])==2
    assert key not in "".join(logs) and key not in page.content()
    assert not [r for r in traffic if r.url!=url]
