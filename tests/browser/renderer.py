"""Production renderer benchmark. JSON lines, one fresh context per sample."""
import functools
import io
import json
import os
import threading
import time
import zipfile
from phase01 import Handler, ROOT, upload, expect, sync_playwright, ThreadingHTTPServer


def layered(count, width=20):
    data = io.BytesIO()
    with zipfile.ZipFile(data, "w", zipfile.ZIP_DEFLATED) as archive:
        for i in range(count):
            folder = i // width
            targets = [i-width, i-width+1] if folder else []
            text = "".join(f"import '../part{j//width}/n{j}';\n" for j in targets)
            archive.writestr(f"src/part{folder}/n{i}.ts", text + f"export const item{i}={i}")
    return {"name": "layers.zip", "mimeType": "application/zip", "buffer": data.getvalue()}


def sample(browser, url, n):
    page = browser.new_page(viewport={"width":1400,"height":950}, reduced_motion="reduce")
    page.set_default_timeout(60000)
    payload = layered(n)
    page.goto(url)
    start = time.perf_counter()
    upload(page, payload)
    expect(page.locator('canvas.map-layer[data-ready=true]' if n==200 or n>=700 else ".react-flow__node").first).to_be_attached(timeout=60000)
    page.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))")
    opened = round(1000*(time.perf_counter()-start),1)
    page.wait_for_timeout(400)
    counts = page.evaluate("""()=>({domNodes:document.querySelectorAll('.react-flow__node-fileNode').length,
         domEdges:document.querySelectorAll('.react-flow__edge').length,
         elements:document.getElementsByTagName('*').length,
         heap:performance.memory?.usedJSHeapSize})""")
    start = time.perf_counter()
    page.get_by_role("searchbox").first.fill("n0.ts")
    expect(page.locator(".react-flow__node-fileNode")).to_have_count(1, timeout=60000)
    query = round(1000*(time.perf_counter()-start),1)
    page.close()
    return dict(files=n,edges=2*(n-20),zipBytes=len(payload["buffer"]),openMs=opened,queryMs=query,**counts)


def main():
    with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=ROOT/"dist/import")) as server:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"),args=["--enable-precise-memory-info"])
            for n in [40,100,200,400,800]:
                for _ in range(3):
                    print(json.dumps(sample(browser,f"http://127.0.0.1:{server.server_port}/",n)),flush=True)
            browser.close()
        server.shutdown()


if __name__ == "__main__":
    main()
