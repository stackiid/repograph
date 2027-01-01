import json
from pathlib import Path
from phase01 import axe, expect, upload
from scanner_checks import synthetic


def diagnostics(page,url,traffic):
    press=lambda label:page.get_by_role("button",name=label,exact=True).click()
    preview=page.get_by_role("region",name="Diagnostics JSON preview")
    approve=page.get_by_role("checkbox",name="I reviewed the JSON and approve this download")
    button=page.get_by_role("button",name="Download diagnostics",exact=True)
    downloads=[]
    page.on("download",lambda d:downloads.append(d))
    page.goto(url)
    bad={"name":"client-internal.zip","mimeType":"application/zip","buffer":b"bad"}
    upload(page,bad)
    expect(page.get_by_role("alert")).to_be_visible()
    press("Limits and privacy")
    press("Review diagnostics")
    expect(preview).to_be_focused()
    empty=json.loads(preview.text_content())
    assert empty["counts"] is None and empty["issues"][0]["operationFailures"]==1
    assert "client-internal" not in preview.text_content()
    press("Cancel review")
    page.keyboard.press("Escape")
    key,fixture=synthetic()
    upload(page,fixture)
    press("Update ZIP")
    page.get_by_role("dialog").locator("input[type=file]").set_input_files(bad)
    expect(page.get_by_role("dialog").get_by_role("alert")).to_be_visible()
    press("Close")
    press("Diagnostics")
    expect(button).to_have_count(0)
    press("Review diagnostics")
    expect(preview).to_be_focused()
    expect(button).to_be_disabled()
    approve.check()
    press("Cancel review")
    expect(preview).to_have_count(0)
    press("Review diagnostics")
    expect(button).to_be_disabled()
    assert not downloads
    text=preview.text_content()
    report=json.loads(text)
    for value in [key,"private-sample","src/local.ts","fixtures/copy.env","sourceContents","ghp_","client-internal","http://","Error:"]:
        assert value not in text,value
    assert report["counts"]["patternCandidates"]==2,report["counts"]
    assert report["counts"]["files"]==2 and report["appVersion"]=="2027.01.01.2"
    assert report["timingsMs"]["constructionMs"]>=0
    assert any(r["operationFailures"]==1 for r in report["issues"])
    axe(page,"diagnostics preview")
    approve.check()
    with page.expect_download() as event:
        button.click()
    assert len(downloads)==1 and event.value.suggested_filename=="repograph-diagnostics.json"
    assert Path(event.value.path()).read_bytes()==text.encode()
    expect(button).to_be_disabled()
    page.keyboard.press("Escape")
    page.set_viewport_size({"width":375,"height":760})
    press("Diagnostics")
    press("Review diagnostics")
    expect(approve).not_to_be_checked()
    assert page.get_by_role("dialog").evaluate("el=>el.scrollWidth<=el.clientWidth+1")
    axe(page,"mobile diagnostics")
    assert len(downloads)==1 and all(r.url==url for r in traffic)
