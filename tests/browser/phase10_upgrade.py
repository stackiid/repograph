"""Upgrade a real Phase 10 browser profile at the same static origin.

Supply the dist directory of the trusted Phase 10 build. No existing browser profile is used.
"""
import argparse
from hashlib import sha256
from ui_controls import pick_choice
import functools
import json
import os
from pathlib import Path
import shutil
import tempfile
import threading

from phase01 import ROOT, ThreadingHTTPServer, sync_playwright, upload, repository, expect
from phase07 import ReleaseHandler, run
from release_roundtrip import button, download


def install(source, target):
    for name in ("index.html", "repograph-sw.js"):
        expected={"index.html":"dce2d3f62b2651205c563e8320cb7841f4375cec952c61673a556cdfc30b956d",
                  "repograph-sw.js":"517be0bbbd502af1671771ba1f103000c3dda70a51d73095653697f6124594ae"}
        assert sha256((source / name).read_bytes()).hexdigest()==expected[name]
        shutil.copyfile(source / name, target / name)


def exercise(page, url, target):
    click = lambda label: button(page, label).click()
    close = lambda: page.keyboard.press("Escape")

    def version():
        click("Diagnostics")
        click("Review diagnostics")
        preview = page.get_by_role("region", name="Diagnostics JSON preview")
        value = json.loads(preview.text_content())["appVersion"]
        close()
        return value

    page.goto(url)
    upload(page, repository())
    assert version() == "phase-10"
    click("Saved views")
    click("Save project locally")
    page.get_by_label("View name").fill("Compatibility")
    click("Save view")
    expect(page.get_by_role("dialog")).to_contain_text("View saved.")
    close()
    click("Insights")
    click("Decisions")
    page.get_by_label("Entry title").fill("Retention decision")
    page.get_by_label("Markdown text").fill("Private rationale from the earlier build")
    page.get_by_label("Linked module").select_option("src/main.ts")
    page.get_by_label("Linked view").select_option("Compatibility")
    click("Save entry")
    expect(page.get_by_role("dialog")).to_contain_text("Entry saved locally.")
    click("Profiles")
    page.get_by_label("Profile name").fill("Prior review")
    click("Save profile")
    expect(page.get_by_role("dialog")).to_contain_text("Profile saved locally.")
    close()
    click("Export")
    before = download(page, "Download JSON")
    close()

    shutil.copytree(ROOT / "dist", target, dirs_exist_ok=True)
    page.goto(url+"import/")
    click("Compatibility")
    assert version() == "2027.01.01.2"
    click("Insights")
    click("Decisions")
    expect(button(page, "View · Compatibility")).to_be_visible()
    expect(button(page, "Module · src/main.ts")).to_be_visible()
    expect(page.get_by_role("dialog")).to_contain_text("Private rationale from the earlier build")
    click("Profiles")
    pick_choice(page.get_by_role("combobox", name="Saved profile", exact=True), label="Prior review")
    expect(page.get_by_label("Profile name")).to_have_value("Prior review")
    close()
    click("Export")
    after = download(page, "Download JSON")
    assert {**json.loads(before),"schemaVersion":"1.7.0"} == json.loads(after)
    assert b"Private rationale" not in after
    close()
    from retention import keep_source
    click("Save")
    keep_source(page)
    expect(button(page, "Saved")).to_be_visible()
    page.reload()
    click("Open")
    click("Insights")
    click("Decisions")
    expect(button(page, "View · Compatibility")).to_be_visible()
    print("PASS Phase 10 to Defeat 4 workspace, saved view, linked decision, profile, re-save and snapshot equality")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("previous", type=Path)
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as staging:
        target = Path(staging, "RepoGraph")
        target.mkdir()
        install(args.previous, target)
        handler = functools.partial(ReleaseHandler, directory=staging)
        with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            with sync_playwright() as pw:
                browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
                run(browser, f"http://127.0.0.1:{server.server_port}/RepoGraph/",
                    lambda page, url: exercise(page, url, target))
                browser.close()
            server.shutdown()
