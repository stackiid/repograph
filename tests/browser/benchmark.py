from retention import keep_source
"""Run three production workflows per synthetic fixture. Prints raw milliseconds as JSON."""
import functools
import io
import json
import os
import threading
import time
import zipfile
from http.server import ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import expect, sync_playwright
from phase01 import Handler, ROOT, upload


def fixture(count):
    content = io.BytesIO()
    with zipfile.ZipFile(content, "w", zipfile.ZIP_DEFLATED) as archive:
        for i in range(count):
            code = (f"import {{ f as previous }} from './f{i-1}';\nexport function f() {{return previous()}}"
                    if i else "export function f() {return 1}")
            archive.writestr(f"src/f{i}.ts", code)
    return {"name":"chain.zip","mimeType":"application/zip","buffer":content.getvalue()}


def elapsed(start):
    return round(1000*(time.perf_counter()-start),1)


def measure(browser, url, count):
    page = browser.new_page(viewport={"width":1400,"height":950}, reduced_motion="reduce")
    page.set_default_timeout(60000)
    page.goto(url)
    payload = fixture(count)
    start = time.perf_counter()
    upload(page,payload)
    expect(page.locator('canvas.map-layer[data-ready=true]' if count>=200 else ".react-flow__node").first).to_be_attached(timeout=60000)
    page.evaluate("() => new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
    opened = elapsed(start)
    used = page.evaluate("performance.memory?.usedJSHeapSize ?? null")
    start = time.perf_counter()
    page.get_by_role("searchbox").first.fill("f0.ts")
    expect(page.locator(".react-flow__node")).to_have_count(1,timeout=60000)
    search = elapsed(start)
    start = time.perf_counter()
    page.get_by_role("button",name="Save",exact=True).click()
    keep_source(page)
    expect(page.get_by_text("Saved",exact=True)).to_be_visible(timeout=60000)
    save = elapsed(start)
    page.get_by_role("button",name="Export",exact=True).click()
    start = time.perf_counter()
    with page.expect_download() as event:
        page.get_by_role("button").filter(has_text="Download JSON").click()
    raw = Path(event.value.path()).read_bytes()
    export = elapsed(start)
    graph=json.loads(raw)
    assert len(graph["nodes"])==count and len(graph["edges"])==count-1
    page.keyboard.press("Escape")
    start=time.perf_counter()
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Architecture health",exact=True).click()
    panel=page.get_by_role("dialog",name="Architecture health")
    expect(panel.get_by_text("Language distribution",exact=True)).to_be_visible()
    expect(panel.get_by_role("button").filter(has_text="Files").first).to_contain_text(str(count))
    dashboard=elapsed(start)
    start=time.perf_counter()
    panel.get_by_role("button",name="Risk map",exact=True).click()
    expect(panel.get_by_label("Filter risk map")).to_be_visible()
    risk=elapsed(start)
    page.close()
    return dict(dashboardMs=dashboard,riskMs=risk,files=count,zipBytes=len(payload["buffer"]),snapshotBytes=len(raw),
                openMs=opened,queryMs=search,saveMs=save,exportMs=export,heapBytes=used,
                **graph["summary"]["timings"])


def main():
    handler=functools.partial(Handler,directory=ROOT/"dist/import")
    with ThreadingHTTPServer(("127.0.0.1",0),handler) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"),
                                        args=["--enable-precise-memory-info"])
            for count in (20,200,800):
                for _ in range(3):
                    print(json.dumps(measure(browser,f"http://127.0.0.1:{server.server_port}/",count)),flush=True)
            browser.close()
        server.shutdown()


if __name__ == "__main__":
    main()
