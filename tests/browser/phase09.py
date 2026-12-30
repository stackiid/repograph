"""Browser workflows run against the production build at a nested Pages path."""
import functools
import shutil
import os
import threading
from tempfile import TemporaryDirectory
from pathlib import Path
from phase01 import Handler, ROOT, ThreadingHTTPServer, sync_playwright
from welcome_checks import welcome
from profile_checks import profiles
from decision_checks import decisions
from design_checks import design

def main():
    with TemporaryDirectory() as base:
        shutil.copytree(ROOT/"node_modules/.rg-legacy/import",Path(base,"Legacy"))
        shutil.copytree(ROOT/"dist", Path(base, "RepoGraph"))
        with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=base)) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            with sync_playwright() as pw:
                browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
                print("Chromium",browser.version,flush=True)
                url=f"http://127.0.0.1:{server.server_port}/RepoGraph/import/"
                for check in [welcome,profiles,decisions,design]:
                    page=browser.new_page(viewport={"width":1440,"height":960},reduced_motion="reduce")
                    errors,requests=[],[]
                    page.on("pageerror",lambda err:errors.append(str(err)))
                    page.on("request",lambda req:requests.append(req.url) if req.url.startswith("http") else None)
                    page.set_default_timeout(6000)
                    url=f"http://127.0.0.1:{server.server_port}/"+("Legacy/" if check==welcome else "RepoGraph/import/")
                    page.goto(url)
                    check(page)
                    assert not errors,errors
                    assert requests and all(u==url for u in requests),requests
                    page.close()
                    print("PASS",check.__name__,flush=True)
                browser.close()
            server.shutdown()

if __name__=="__main__":
    main()
