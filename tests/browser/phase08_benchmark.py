from retention import keep_source
"""Local production gate for user-visible performance measurements. No telemetry."""
import json
import functools
import os
import statistics
import threading
import time
from pathlib import Path
from benchmark import fixture, elapsed
from phase01 import Handler, ROOT, ThreadingHTTPServer, expect, sync_playwright, upload

# Milliseconds, median of three independent pages. Record first, investigate before changing budgets.
LIMITS = {20: (1800, 500), 200: (3500, 1500), 800: (8000, 4000)}
COMMON = dict(renderMs=3000, layoutMs=1500, searchMs=1000, filterMs=500, saveMs=1500, exportMs=2000)
STAGES = set(COMMON) | {"extractionMs","parsingMs","resolutionMs","constructionMs","metricsMs","totalMs"}


def measure(browser,url,n):
    page=browser.new_page(viewport={"width":1440,"height":960},reduced_motion="reduce")
    page.set_default_timeout(60000)
    calls=[]
    page.on("request",lambda r:calls.append(r.url) if r.url.startswith("http") else None)
    page.goto(url)
    def press(label):
        page.get_by_role("button",name=label,exact=True).click()
    def read():
        press("Diagnostics")
        box=page.get_by_role("dialog",name="Project diagnostics")
        data=box.locator("dd[data-ms]").evaluate_all("""els=>Object.fromEntries(els.map(e=>[e.dataset.stage,Number(e.dataset.ms)]))""")
        page.keyboard.press("Escape")
        return data
    payload=fixture(n)
    start=time.perf_counter()
    upload(page,payload)
    expect(page.locator('canvas.map-layer[data-ready=true]' if n>=200 else ".react-flow__node").first).to_be_attached(timeout=60000)
    page.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
    opened=elapsed(start)
    heap=page.evaluate("performance.memory?.usedJSHeapSize ?? null")
    first=read()
    assert {"constructionMs","layoutMs","renderMs","totalMs"}<=first.keys(),first
    assert not {"saveMs","searchMs","exportMs"}.intersection(first.keys())
    page.get_by_role("searchbox").first.fill("f0.ts")
    expect(page.locator(".react-flow__node")).to_have_count(1,timeout=60000)
    page.get_by_role("tab",name="Code").click()
    panel=page.get_by_role("region",name="Project search")
    panel.get_by_role("searchbox").fill("return 1")
    expect(panel.get_by_role("status")).to_contain_text("1 matching line")
    press("Save")
    keep_source(page)
    expect(page.get_by_role("button",name="Saved",exact=True)).to_be_visible(timeout=60000)
    press("Export")
    with page.expect_download() as info:
        press("Download JSON")
    snapshot=json.loads(Path(info.value.path()).read_bytes())
    assert len(snapshot["nodes"])==n and len(snapshot["edges"])==n-1
    page.keyboard.press("Escape")
    final=read()
    assert set(final)==STAGES,final
    assert all(0<=v<86400000 for v in final.values())
    assert calls==[url],calls
    page.close()
    return {**final,**first,"openMs":opened,"zipBytes":len(payload["buffer"]),"heapBytes":heap}


def main():
    with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=ROOT/"dist/import")) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"),args=["--enable-precise-memory-info"])
            print("Chromium",browser.version,flush=True)
            violations=[]
            for n,(opening,total) in LIMITS.items():
                rows=[measure(browser,f"http://127.0.0.1:{server.server_port}/",n) for _ in range(3)]
                medians={k:statistics.median(row[k] for row in rows) if rows[0][k] is not None else None for k in rows[0]}
                print(json.dumps(dict(files=n,medians=medians,runs=rows)),flush=True)
                for k,budget in dict(COMMON,openMs=opening,totalMs=total).items():
                    if medians[k]>budget:
                        violations.append((n,k,medians[k],budget))
            browser.close()
            assert not violations,violations
        server.shutdown()


if __name__=="__main__":
    main()
