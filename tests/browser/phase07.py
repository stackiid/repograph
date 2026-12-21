"""Phase 7 production browser regression suite on a static subpath."""
import functools
import os
import tempfile
import threading
import shutil
from pathlib import Path
from urllib.parse import urlparse
from phase01 import Handler,ROOT,sync_playwright,ThreadingHTTPServer
from workspace_checks import check_workspaces
from incremental_checks import check_incremental
from offline_checks import check_offline


class ReleaseHandler(Handler):
    def end_headers(self):
        # Test deployments replace the worker more than once in a second.
        # Avoid last-modified collisions between those real, distinct builds.
        self.send_header("Cache-Control","no-store")
        super().end_headers()


def run(browser,url,check):
    context=browser.new_context(viewport={"width":1440,"height":960},reduced_motion="reduce")
    page=context.new_page()
    page.set_default_timeout(10000)
    errors,urls=[],[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    context.on("request",lambda r:urls.append(r.url))
    try:
        check(page,url)
        assert not errors,errors
        assert not [u for u in urls if urlparse(u).scheme in ("http","https") and not u.startswith(url)], urls
    except Exception:
        print("Page errors",errors,flush=True)
        print(page.locator("body").inner_text()[-700:],flush=True)
        raise
    finally:
        context.close()


def main():
    with tempfile.TemporaryDirectory() as staging:
        target=Path(staging,"repograph")
        shutil.copytree(ROOT/"dist",target)
        with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(ReleaseHandler,directory=staging)) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            with sync_playwright() as pw:
                browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
                print("Chromium",browser.version,flush=True)
                url=f"http://127.0.0.1:{server.server_port}/repograph/"
                run(browser,url+"import/",check_workspaces)
                run(browser,url+"import/",check_incremental)
                run(browser,url,lambda page,base:check_offline(page,base,target))
                browser.close()
            server.shutdown()


if __name__=="__main__":
    main()
