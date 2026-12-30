"""Run on the local production build in isolated Chromium profiles."""
import functools
import os
import threading
from phase01 import Handler, ROOT, ThreadingHTTPServer, sync_playwright
from diagnostics_checks import diagnostics
from accessibility_checks import accessibility
from scanner_checks import scanner
from privacy_checks import privacy


def run(browser, url, check):
    ctx = browser.new_context(viewport={"width": 1440, "height": 960}, reduced_motion="reduce")
    page = ctx.new_page()
    page.set_default_timeout(12000)
    errors, traffic = [], []
    page.on("pageerror", lambda e: errors.append(str(e)))
    ctx.on("request", lambda r: traffic.append(r) if r.url.startswith(("https:", "http:")) else None)
    try:
        check(page, url, traffic)
        assert not errors, errors
        if check != privacy:
            assert all(r.url == url and r.method == "GET" for r in traffic), [r.url for r in traffic]
        print("PASS", check.__name__, flush=True)
    finally:
        ctx.close()


def main():
    with ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler, directory=ROOT)) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
            print("Chromium", browser.version, flush=True)
            url = f"http://127.0.0.1:{server.server_port}/"
            for check in (privacy,scanner,accessibility,diagnostics):
                run(browser, url+("node_modules/.rg-legacy/import/" if check==privacy else "dist/import/"), check)
            browser.close()
        server.shutdown()


if __name__ == "__main__":
    main()
