from ui_controls import pick_choice
"""Measure a full miss in each mode, including UI, scheduling and debounce."""
import functools
import json
import os
import threading
import time
from http.server import ThreadingHTTPServer
from playwright.sync_api import expect, sync_playwright
from benchmark import fixture, elapsed
from phase01 import Handler, ROOT, upload


def measure(browser, url, count):
    page = browser.new_page(viewport={"width": 1400, "height": 950}, reduced_motion="reduce")
    page.set_default_timeout(60000)
    page.goto(url)
    upload(page, fixture(count))
    page.get_by_role("tab", name="Code").click()
    search = page.get_by_role("region", name="Project search")
    field = search.get_by_role("searchbox")
    status = search.get_by_role("status")
    row = {"files": count}
    for mode in ("source", "identifier", "filename", "regex"):
        field.fill("")
        pick_choice(search.get_by_role("combobox"), mode)
        expect(status).to_contain_text("Enter a query")
        page.evaluate("""() => new Promise(resolve => {
            const s = window.sample = {max:0};
            function tick(now){
                if(s !== window.sample) return;
                if(s.last) s.max = Math.max(s.max, now - s.last);
                s.last = now;
                requestAnimationFrame(tick);
                resolve();
            }
            requestAnimationFrame(tick);
        })""")
        start = time.perf_counter()
        field.fill(r"^export function none\d+$" if mode == "regex" else "noSuchSymbol")
        expect(status).to_contain_text(f"{count} files fully scanned", timeout=60000)
        row[mode + "Ms"] = elapsed(start)
        assert status.inner_text().startswith("0 ")
        row[mode + "FrameGapMs"] = round(page.evaluate("""() => new Promise(resolve =>
            requestAnimationFrame(() => {
                resolve(window.sample.max);
                window.sample = null;
            }))"""), 1)
    page.get_by_role("button", name="Insights", exact=True).click()
    dialog = page.get_by_role("dialog", name="Project insights")
    dialog.get_by_role("button", name="Compare", exact=True).click()
    pick_choice(dialog.get_by_role("combobox", name="After", exact=True), "active")
    start = time.perf_counter()
    dialog.get_by_role("button", name="Compare snapshots").click()
    expect(dialog).to_contain_text("Comparison complete", timeout=60000)
    row["compareMs"] = elapsed(start)
    expect(dialog).to_contain_text("Changed symbols (0)")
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
