"""End-to-end timings of real layered 8K PNG downloads on small, medium and large chains."""
import functools
import json
import os
import threading
import time
from pathlib import Path
from phase01 import Handler, ROOT, upload, expect, sync_playwright, ThreadingHTTPServer
from benchmark import fixture, elapsed
from png_consumer import inspect_png


def measure(browser, url, count):
    page = browser.new_page(viewport={"width":1400, "height":950}, reduced_motion="reduce")
    page.set_default_timeout(90000)
    page.goto(url)
    upload(page, fixture(count))
    button = lambda n:page.get_by_role("button",name=n,exact=True)
    button("Export").click()
    expect(button("Export PNG")).to_be_enabled(timeout=30000)
    start = time.perf_counter()
    button("Export PNG").click()
    expect(button("Download PNG")).to_be_enabled(timeout=30000)
    preview = elapsed(start)
    start = time.perf_counter()
    with page.expect_download() as obs:
        button("Download PNG").click()
    item = obs.value
    data = Path(item.path()).read_bytes()
    duration = elapsed(start)
    svg = page.get_by_role("dialog").get_by_role("img").evaluate("async img=> (await fetch(img.src)).text()")
    assert svg.count("<title>") == count + count - 1
    size = inspect_png(data,item.suggested_filename,svg,8192)
    page.close()
    return dict(files=count,previewMs=preview,downloadMs=duration,bytes=len(data),size=size)


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=ROOT/"dist/import")) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
            for count in (20,200,800):
                for _ in range(3):
                    print(json.dumps(measure(browser,f"http://127.0.0.1:{server.server_port}/",count)),flush=True)
            browser.close()
        server.shutdown()
