"""Release integration on the actual static pair, in fresh browser contexts."""
import functools
import os
import shutil
import tempfile
import threading
from pathlib import Path

from phase01 import ROOT, ThreadingHTTPServer, sync_playwright
from phase07 import ReleaseHandler, run
from concurrent_saves import concurrent_saves
from release_roundtrip import legacy_roundtrip, source_free_names


def main():
    with tempfile.TemporaryDirectory() as staging:
        target = Path(staging, "RepoGraph")
        shutil.copytree(ROOT / "dist", target)
        handler = functools.partial(ReleaseHandler, directory=staging)
        with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            try:
                with sync_playwright() as pw:
                    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
                    url = f"http://127.0.0.1:{server.server_port}/RepoGraph/import/"
                    print("Chromium", browser.version, flush=True)
                    for check in (concurrent_saves, legacy_roundtrip, source_free_names):
                        run(browser, url, check)
                    browser.close()
            finally:
                server.shutdown()


if __name__ == "__main__":
    main()
