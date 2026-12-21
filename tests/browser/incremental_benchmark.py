"""Compare real worker updates with a cold analysis of the identical revised archive."""
import functools
import io
import json
import os
import threading
import zipfile
from pathlib import Path
from benchmark import fixture
from phase01 import Handler, ROOT, ThreadingHTTPServer, expect, sync_playwright, upload


def revise(original, count):
    out = io.BytesIO()
    with zipfile.ZipFile(io.BytesIO(original["buffer"])) as source, zipfile.ZipFile(
        out, "w", zipfile.ZIP_DEFLATED
    ) as archive:
        for name in source.namelist():
            raw = source.read(name)
            if name == f"src/f{count - 1}.ts":
                raw += b"\nexport const changed = 1;\n"
            archive.writestr(name, raw)
    return {**original, "buffer": out.getvalue()}


def analyze(browser, url, payload, count, initial=None):
    page = browser.new_page(viewport={"width": 1440, "height": 960}, reduced_motion="reduce")
    page.set_default_timeout(90000)
    page.goto(url)

    def press(name):
        page.get_by_role("button", name=name, exact=True).click()

    upload(page, initial or payload)
    if initial:
        press("Update ZIP")
        dialog = page.get_by_role("dialog", name="Update ZIP")
        dialog.locator("input[type=file]").set_input_files(payload)
        expect(dialog).to_contain_text(
            f"Reused {count - 1} parser results · Parsed 1 file.", timeout=90000
        )
        press("Close")
    press("Export")
    with page.expect_download() as event:
        press("Download JSON")
    graph = json.loads(Path(event.value.path()).read_bytes())
    page.close()
    assert len(graph["nodes"]) == count and len(graph["edges"]) == count - 1
    del graph["id"], graph["analyzedAt"]
    return graph, graph["summary"].pop("timings")


def main():
    handler = functools.partial(Handler, directory=ROOT / "dist/import")
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        url = f"http://127.0.0.1:{server.server_port}/"
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
            for count in (20, 200, 800):
                initial = fixture(count)
                payload = revise(initial, count)
                for run in range(3):
                    updated, warm = analyze(browser, url, payload, count, initial)
                    full, cold = analyze(browser, url, payload, count)
                    assert updated == full
                    print(json.dumps(dict(files=count, run=run + 1, reused=count - 1,
                                          update=warm, full=cold)), flush=True)
            browser.close()
        server.shutdown()


if __name__ == "__main__":
    main()
