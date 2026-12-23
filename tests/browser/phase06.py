from ui_controls import pick_choice
"""Phase 6 desktop and mobile release tests. See docs/testing/TEST_STRATEGY.md."""
import functools
import io
import json
import os
import tempfile
import threading
import zipfile
from pathlib import Path
from urllib.parse import urlparse
from phase01 import Handler, ROOT, upload, expect, sync_playwright, ThreadingHTTPServer, axe
from export_consumers import graph_contract, bundle_contract, check_svg, check_csv, check_text_formats, check_pdf


def fixture():
    stream = io.BytesIO()
    with zipfile.ZipFile(stream, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("main.ts", """// PRIVATE_LINE
import './lib';
import './=rates,"abc"';
import './missing';""")
        z.writestr("lib.ts", "import './main'; // PRIVATE_LINE")
        z.writestr('=rates,"abc".ts', "export const qty=1")
        z.writestr("one/index.ts", "")
        z.writestr("two/index.ts", "")
        z.writestr("[x](bad)#quot;%<svg>.ts", "export const item=2")
        for i in range(8):
            z.writestr(f"etc/unit{i}.ts", "import '../lib'")
    return {"name": "workshop.zip", "mimeType": "application/zip", "buffer": stream.getvalue()}


def check(browser, url):
    page = browser.new_page(viewport={"width": 1440, "height": 960}, reduced_motion="reduce")
    page.set_default_timeout(10000)
    requests, errors, workers = [], [], []
    page.on("request", lambda r: requests.append(r.url))
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("worker", lambda w: workers.append(w.url))
    page.emulate_media(color_scheme="dark")
    page.goto(url)
    upload(page, fixture())
    btn = lambda name: page.get_by_role("button", name=name, exact=True)
    dialog = page.get_by_role("dialog")
    field = lambda name: dialog.get_by_label(name, exact=True)
    press = page.keyboard.press
    output = os.getenv("RG_CAPTURE")

    def capture(name):
        if output:
            page.screenshot(path=str(Path(output) / (name + ".jpg")), quality=85)

    def download(name):
        with page.expect_download() as info:
            btn(name).click()
        item = info.value
        data = Path(item.path()).read_bytes()
        assert data
        return data

    btn("Export").focus()
    press("Enter")
    expect(btn("Close export modal")).to_be_focused()
    expect(btn("Export SVG")).to_be_enabled()
    capture("studio6")
    axe(page, "export settings")
    field("Width (px)").fill("8")
    expect(dialog.get_by_role("alert")).to_contain_text("width")
    expect(btn("Export SVG")).to_be_disabled()
    axe(page,"unavailable diagram actions")
    field("Width (px)").fill("1024")
    field("Height (px)").fill("640")
    field("Title").fill('Design <img> "review"')
    field("Notes").fill("Notes & details")
    for label, value in [("Theme", "dark"), ("Background", "transparent"), ("File labels", "paths"),
                         ("Spacing", "1.6"), ("Legend", "hide"), ("Mermaid direction", "BT")]:
        pick_choice(dialog.get_by_role("combobox", name=label, exact=True), value)
    expect(btn("Export SVG")).to_be_enabled()
    image = dialog.get_by_role("img")
    preview = image.evaluate("async img => (await fetch(img.src)).text()")
    svg = download("Export SVG")
    assert preview.encode() == svg
    check_svg(svg)
    pick_choice(field("Preview zoom"), "2")
    expect(image).to_have_css("width","2048px")
    assert image.evaluate("e=>e.clientWidth===2048 && e.parentElement.scrollWidth>=2048")
    pick_choice(field("Preview zoom"), "0")
    print("PASS settings and exact SVG preview bytes, safe XML and image load", flush=True)
    mmd = download("Download .mmd").decode()
    csv = download("Edge Inventory (.csv)")
    check_csv(csv)
    md = download("Architecture Doc (.md)").decode()
    assert md == download("Architecture Doc (.md)").decode()
    check_text_formats(browser, mmd, md)
    assert len(workers) >= 4
    print("PASS CSV parser, Mermaid parsing and rendering and Markdown consumer", flush=True)

    graph = json.loads(download("Download JSON"))
    graph_contract(graph)
    assert graph["sourceContents"] == {} and "PRIVATE_LINE" not in json.dumps(graph)
    brief = download("Download .repograph")
    bundle_contract(brief, False)
    source = dialog.get_by_role("checkbox")
    source.check()
    full = download("Download .repograph")
    bundle_contract(full, True)
    expect(source).not_to_be_checked()
    source.check()
    press("Escape")
    expect(btn("Export")).to_be_focused()
    btn("Export").click()
    expect(source).not_to_be_checked()
    print("PASS schemas, independent bundle reader and opt-in reset", flush=True)
    btn("Preview print / PDF").click()
    expect(btn("Print / Save PDF")).to_be_enabled()
    capture("print6")
    axe(page, "print preview")
    page.evaluate("window.print=()=>{window.printRequested=true}")
    btn("Print / Save PDF").click()
    assert page.evaluate("window.printRequested===true")
    count = page.locator(".rg-sheet").count()
    pdf = page.pdf(prefer_css_page_size=True, print_background=True)
    if output:
        (Path(output) / "report6.pdf").write_bytes(pdf)
    check_pdf(pdf, count)
    press("Escape")
    expect(btn("Preview print / PDF")).to_be_focused()
    btn("Reset style").click()
    expect(field("Title")).to_have_value("")
    page.evaluate("""() => {window.original=window.Worker;
       window.Worker=class{postMessage(){} terminate(){window.terminated=true}}}""")
    btn("Download JSON").click()
    btn("Cancel export").click()
    expect(dialog.get_by_role("status")).to_contain_text("cancelled")
    assert page.evaluate("window.terminated")
    page.evaluate("() => {window.Worker=class{constructor(){throw Error('worker blocked')}}}")
    assert json.loads(download("Download JSON"))["sourceContents"] == {}
    page.evaluate("() => {window.Worker=window.original}")
    press("Escape")
    print("PASS cancellation, fallback, keyboard and print action", flush=True)

    btn("Insights").click()
    btn("Compare").click()
    def payload(data):
        return {"name":"share.repograph", "mimeType":"application/octet-stream", "buffer":data}
    field("After JSON").set_input_files(payload(brief))
    btn("Compare snapshots").click()
    expect(dialog).to_contain_text("Changed files (0)")
    press("Escape")
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Import Another",exact=True).click()
    upload(page, payload(b"malformed"), ".repograph")
    expect(page.get_by_role("alert")).to_contain_text("ZIP")
    for raw, word in [(brief, "unavailable"), (full, "PRIVATE_LINE")]:
        upload(page, payload(raw), ".repograph")
        btn("Table View").click()
        page.get_by_role("row").filter(has_text="main.ts").first.click()
        if raw == full:
            btn("Source Preview").click()
            expect(dialog).to_contain_text(word)
            press("Escape")
        else:
            expect(btn("Source Preview")).to_be_disabled()
            page.get_by_role("button",name="More",exact=True).click()
            page.get_by_role("menuitem",name="Import Another",exact=True).click()
    print("PASS .repograph import, comparison and malformed recovery", flush=True)
    page.set_viewport_size({"width":375,"height":740})
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Switch to light theme",exact=True).click()
    btn("Export").click()
    expect(btn("Export SVG")).to_be_enabled()
    for title in ("mobile export", "mobile print"):
        if title == "mobile print":
            btn("Preview print / PDF").click()
            expect(btn("Print / Save PDF")).to_be_enabled()
        assert dialog.evaluate("el=>el.scrollWidth<=el.clientWidth+1 && [...el.querySelectorAll('.rg-export-scroll,.rg-preview-scroll')].every(d=>d.scrollWidth<=d.clientWidth+1)")
        capture(title.replace(" ", "-")+"6")
        axe(page, title)
    press("Escape")
    press("Escape")
    assert not errors, errors
    assert not [u for u in requests if urlparse(u).scheme in ("http","https") and not u.startswith(url)]
    page.close()
    print("PASS responsive dialogs and local-only traffic")


def main():
    with tempfile.TemporaryDirectory() as staging:
        target = Path(staging,"repograph")
        target.mkdir()
        (target/"index.html").write_bytes((ROOT/"dist/import/index.html").read_bytes())
        with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=staging)) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
                print("Chromium",browser.version,flush=True)
                check(browser,f"http://127.0.0.1:{server.server_port}/repograph/")
                browser.close()
            server.shutdown()


if __name__ == "__main__":
    main()
