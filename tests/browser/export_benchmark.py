"""Time production export actions with three independent pages per project size."""
import functools
import json
import os
import threading
import time
from pathlib import Path
from http.server import ThreadingHTTPServer
from playwright.sync_api import expect, sync_playwright
from benchmark import fixture, elapsed
from phase01 import Handler, ROOT, upload


def measure(browser, url, count):
    page = browser.new_page(viewport={"width": 1400, "height": 950}, reduced_motion="reduce")
    page.set_default_timeout(60000)
    page.goto(url)
    upload(page, fixture(count))
    button = lambda label: page.get_by_role("button", name=label, exact=True)
    expect(button("Export")).to_be_visible(timeout=60000)
    row = dict(files=count)
    start = time.perf_counter()
    button("Export").click()
    expect(button("Export SVG")).to_be_enabled(timeout=60000)
    row["previewMs"] = elapsed(start)
    for key, label in [("svg","Export SVG"), ("mermaid","Download .mmd"), ("csv","Edge Inventory (.csv)"),
                       ("md","Architecture Doc (.md)"), ("analysis","Download .repograph"),
                       ("source","Download .repograph")]:
        if key == "source":
            page.get_by_role("dialog").get_by_role("checkbox").check()
        start = time.perf_counter()
        with page.expect_download() as event:
            button(label).click()
        size = Path(event.value.path()).stat().st_size
        row[key+"Ms"] = elapsed(start)
        row[key+"Bytes"] = size
        assert size
    assert row["analysisBytes"] < row["sourceBytes"]
    start = time.perf_counter()
    button("Preview print / PDF").click()
    expect(button("Print / Save PDF")).to_be_enabled(timeout=60000)
    row["printPreviewMs"] = elapsed(start)
    row["pages"] = page.locator(".rg-sheet").count()
    assert row["pages"] <= 25
    page.close()
    return row


def main():
    handler = functools.partial(Handler, directory=ROOT / "dist/import")
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
            for count in (20, 200, 800):
                for _ in range(3):
                    print(json.dumps(measure(browser, f"http://127.0.0.1:{server.server_port}/", count)), flush=True)
            browser.close()
        server.shutdown()


if __name__ == "__main__":
    main()
