"""Compare archived releases using the new build in isolated offline pages."""
import argparse
import functools
import json
import os
import threading
from pathlib import Path
from zipfile import ZipFile

from phase01 import ROOT, Handler, ThreadingHTTPServer, expect, sync_playwright, upload
from release_roundtrip import button, download


def payload(path):
    return {"name": "RepoGraph.zip", "mimeType": "application/zip", "buffer": path.read_bytes()}


def analyze(browser, url, initial, update=None):
    page = browser.new_page(viewport={"width": 1440, "height": 960}, reduced_motion="reduce")
    page.set_default_timeout(90000)
    errors, requests = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda r: requests.append(r.url) if r.url.startswith("http") else None)
    page.goto(url)
    page.context.set_offline(True)
    upload(page, payload(initial))
    if update:
        button(page, "Update ZIP").click()
        dialog = page.get_by_role("dialog", name="Update ZIP")
        dialog.locator("input[type=file]").set_input_files(payload(update))
        expect(dialog).to_contain_text("Rebuilt all links", timeout=90000)
        print(dialog.get_by_role("status").inner_text(), flush=True)
        button(page, "Close").click()
    button(page, "Export").click()
    graph = json.loads(download(page, "Download JSON"))
    assert not errors and requests == [url], (errors, requests)
    assert graph["sourceContents"] == {}
    assert all(ev["codeSnippet"] == "" for edge in graph["edges"] for ev in edge["evidence"])
    del graph["id"], graph["analyzedAt"], graph["summary"]["timings"]
    page.close()
    return graph


def check(browser, url, previous, current):
    fresh = analyze(browser, url, current)
    with ZipFile(current) as z:
        assert {n["path"] for n in fresh["nodes"]} == {p.split("/", 1)[1] for p in z.namelist()}
    for source in (previous, current):
        result = analyze(browser, url, source, current)
        assert result == fresh, [k for k in fresh if result.get(k) != fresh[k]]
    print("PASS full and updated archives agree,", len(fresh["nodes"]), "nodes,",
          len(fresh["edges"]), "links, zero source bodies")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("previous", type=Path)
    parser.add_argument("current", type=Path)
    args = parser.parse_args()
    handler = functools.partial(Handler, directory=ROOT / "dist")
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
            check(browser, f"http://127.0.0.1:{server.server_port}/", args.previous, args.current)
            browser.close()
        server.shutdown()
