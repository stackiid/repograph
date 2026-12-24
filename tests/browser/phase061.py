from ui_controls import pick_choice
"""Production PNG downloads, portability, privacy and interaction tests."""
import functools
import io
import os
import tempfile
import threading
from pathlib import Path
from urllib.parse import urlparse
from PIL import Image
from phase01 import Handler, ROOT, upload, expect, sync_playwright, ThreadingHTTPServer, axe
from phase06 import fixture
from png_consumer import inspect_png, compare_pixels


def check(browser, url):
    page = browser.new_page(viewport={"width":1440,"height":960}, reduced_motion="reduce")
    page.set_default_timeout(15000)
    errors, urls, downloads = [], [], []
    page.on("pageerror", lambda exc:errors.append(str(exc)))
    page.on("request",lambda r:urls.append(r.url))
    page.on("download",lambda file:downloads.append(file.suggested_filename))
    page.goto(url)
    page.context.set_offline(True)
    btn = lambda name:page.get_by_role("button",name=name,exact=True)
    dialog = page.get_by_role("dialog")
    select = lambda label:dialog.get_by_role("combobox",name=label,exact=True)
    press = page.keyboard.press
    image = dialog.get_by_role("img")
    artwork = lambda:image.evaluate("async img=> (await fetch(img.src)).text()")

    def download(edge):
        pick_choice(select("Resolution"), str(edge))
        with page.expect_download(timeout=90000) as obs:
            btn("Download PNG").click()
        item = obs.value
        raw = Path(item.path()).read_bytes()
        expect(btn("Download PNG")).to_be_enabled()
        preview = artwork()
        size = inspect_png(raw, item.suggested_filename, preview, edge)
        expect(dialog).to_contain_text(f"{size[0]} × {size[1]} px")
        return raw, preview, size

    page.locator("#pick-demo").click()
    btn("Load Demo Graph").first.click()
    btn("Export").click()
    btn("Export PNG").focus()
    press("Enter")
    expect(btn("Back to exports")).to_be_focused()
    expect(btn("Download PNG")).to_be_enabled()
    expect(select("Resolution")).to_have_attribute("data-selected", "8192")
    axe(page,"PNG desktop")
    for level in ["0.25","0.5","1","0"]:
        pick_choice(select("PNG zoom"), level)
        if level != "0":
            expect(image).to_have_css("width",f"{int(8192*float(level))}px")
            assert image.evaluate("e=>e.parentElement.scrollWidth>=e.clientWidth")
    data, preview, size = download(4096)
    for label in ["RepoGraph","pulse-commerce-web","Demo","LEGEND","ANALYZED","CREATED","Cycle member","Dynamic / re-export"]:
        assert label in preview, label
    compare_pixels(page,preview,size,data)
    download(8192)
    download(12288)
    btn("Back to exports").click()
    dialog.get_by_label("Title",exact=True).fill("Storefront architecture")
    dialog.get_by_label("Notes",exact=True).fill("Application entry points, shared components and service dependencies")
    pick_choice(select("Theme"), "dark")
    btn("Export PNG").click()
    raw, dark, _ = download(16384)
    assert all(s in dark for s in ["Storefront architecture", "pulse-commerce-web", "shared components", "#fff3de"])
    if os.environ.get("RG_PNG_EXAMPLE"):
        Path(os.environ["RG_PNG_EXAMPLE"]).write_bytes(raw)
    btn("Download PNG").click()
    expect(dialog.get_by_role("status")).to_contain_text("Rendering PNG")
    btn("Cancel export").click()
    expect(dialog.get_by_role("status")).to_contain_text("cancelled")
    expect(btn("Download PNG")).to_be_enabled()
    press("Escape")
    expect(btn("Export PNG")).to_be_focused()
    btn("Export PNG").click()
    page.evaluate("""() => {window.oldCtx=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=()=>null}""")
    btn("Download PNG").click()
    expect(dialog.get_by_role("alert")).to_contain_text("smaller PNG")
    page.evaluate("()=>{HTMLCanvasElement.prototype.getContext=window.oldCtx}")
    btn("Back to exports").click()
    press("Escape")
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Import Another",exact=True).click()
    upload(page,fixture())
    page.get_by_role("searchbox").first.fill("main.ts")
    expect(page.locator(".react-flow__node")).to_have_count(1)
    btn("Export").click()
    dialog.get_by_label("Title",exact=True).fill('Design <script> & review')
    dialog.get_by_label("Notes",exact=True).fill("Local only <image> & notes")
    for field,value in [("Theme","dark"),("Background","transparent"),("Legend","hide")]:
        pick_choice(select(field), value)
    btn("Export PNG").click()
    expect(btn("Entire")).to_have_attribute("aria-pressed","true")
    btn("Selected part").click()
    btn("Use filtered graph").click()
    pick_choice(select("Graph area"), "ratio")
    data, preview, size = download(4096)
    assert all(text in preview for text in ["&lt;script&gt;","&lt;image&gt;","1 / 14","0 / ","workshop", "main.ts"])
    assert "LEGEND" not in preview and "one/index.ts" not in preview
    with Image.open(io.BytesIO(data)) as img:
        assert img.getpixel((0,0))[3]==0 and img.getchannel("A").getextrema()==(0,255)
    print("PASS filtered, transparent, hostile and legend-hidden preview, trigger focus, cancel and rendering failure recovery",flush=True)
    page.set_viewport_size({"width":375,"height":740})
    expect(btn("Download PNG")).to_be_enabled()
    for width in (375,768):
        page.set_viewport_size({"width":width,"height":740})
        assert dialog.evaluate("d=>[d,d.querySelector('.rg-png-panel')].every(e=>e.scrollWidth<=e.clientWidth+1)")
        axe(page,"PNG "+str(width))
    pick_choice(select("Resolution"), "16384")
    btn("Download PNG").click()
    expect(btn("Cancel export")).to_be_visible()
    expect(btn("Back to exports")).to_be_focused()
    press("Escape")
    expect(btn("Export PNG")).to_be_focused()
    press("Escape")
    assert len(downloads)==5, downloads
    assert not [u for u in urls if urlparse(u).scheme in ("http","https") and not u.startswith(url)],urls
    assert not errors,errors
    page.close()
    print("PASS offline PNG, close while busy, keyboard, desktop, tablet and mobile")


def main():
    with tempfile.TemporaryDirectory() as staging:
        target=Path(staging,"repograph")
        target.mkdir()
        (target/"index.html").write_bytes((ROOT/"dist/import/index.html").read_bytes())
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
