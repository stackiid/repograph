from retention import keep_source
from ui_controls import decide
"""Exercise real file pickers and downloads without an external service."""
import io
import json
import zipfile
from pathlib import Path
from phase01 import ROOT, axe, expect, upload


def button(page, name):
    return page.get_by_role("button", name=name, exact=True)


def command(page, query):
    page.keyboard.press("Control+k")
    search = page.get_by_label("Search commands and files")
    expect(search).to_be_focused()
    page.keyboard.type(query)
    page.keyboard.press("Enter")


def download(page, label):
    with page.expect_download() as delivery:
        button(page, label).press("Enter")
    return Path(delivery.value.path()).read_bytes()


def legacy_roundtrip(page, url):
    key = page.keyboard.press
    traffic = []
    page.context.on("request", lambda r: traffic.append((r.method, r.url)) if r.url.startswith("http") else None)
    page.goto(url)
    expect(page.get_by_role("link", name="RepoGraph home")).to_be_visible()
    key("Tab")
    expect(page.get_by_role("link", name="RepoGraph home")).to_be_focused()
    key("Tab")
    coverage = page.get_by_role("link", name="Coverage", exact=True)
    expect(coverage).to_be_focused()
    expect(coverage).to_have_attribute("href", "../coverage/")
    key("Tab")
    expect(button(page, "Limits and privacy")).to_be_focused()
    key("Enter")
    strict = page.get_by_role("checkbox", name="Strict Local-Only Mode", exact=True)
    strict.press("Space")
    expect(strict).to_be_checked()
    key("Escape")
    page.locator("#pick-github").click()
    expect(page.locator("#github-repo-url")).to_be_disabled()
    expect(page.get_by_role("button",name="Analyze Public Repo",exact=True)).to_be_disabled()
    page.locator("#pick-zip").click()
    page.context.set_offline(True)
    with page.expect_file_chooser() as chooser:
        command(page, "/snapshot")
    chooser.value.set_files(ROOT / "src/test/fixtures/legacy-v1.json")
    expect(button(page, "Export")).to_be_visible()
    command(page, "src/f1.ts")
    expect(page.get_by_label("Selected module inspector")).to_contain_text("f1.ts")
    command(page, "/source")
    expect(page.get_by_role("dialog")).to_contain_text("f0")
    key("Escape")
    command(page, "/save")
    keep_source(page)
    expect(button(page, "Saved")).to_be_visible()
    command(page, "/export")
    raw = download(page, "Download JSON")
    graph = json.loads(raw)
    assert graph["schemaVersion"] == "1.7.0" and graph["sourceContents"] == {}
    assert len(graph["nodes"]) == 2 and len(graph["edges"]) == 1
    assert all(not ev["codeSnippet"] for ev in graph["edges"][0]["evidence"])
    snapshot = download(page, "Download .repograph")
    with zipfile.ZipFile(io.BytesIO(snapshot)) as archive:
        assert archive.testzip() is None
        assert json.loads(archive.read("graph.json")) == graph
    key("Escape")
    page.get_by_role("button",name="More",exact=True).press("Enter")
    page.get_by_role("menuitem",name="Import Another",exact=True).press("Enter")
    with page.expect_file_chooser() as again:
        command(page, "/snapshot")
    again.value.set_files({"name": "restored.repograph", "mimeType": "application/octet-stream", "buffer": snapshot})
    expect(button(page, "Export")).to_be_visible()
    button(page, "Table View").press("Enter")
    button(page, "Inspect src/f1.ts").press("Enter")
    expect(button(page, "Source Preview")).to_be_disabled()
    # Imported snapshots retain IDs. Declining replacement must keep the local source copy.
    prompts = []
    button(page, "Save").press("Enter")
    keep_source(page, replace=False)
    prompts.append(decide(page,False,"Replace this local project"))
    assert len(prompts) == 1 and "Replace" in prompts[0]
    page.get_by_role("button",name="More",exact=True).press("Enter")
    page.get_by_role("menuitem",name="Import Another",exact=True).press("Enter")
    expect(page.get_by_role("region", name="Project dashboard")).to_contain_text("Includes source")
    axe(page, "offline migrated project")
    # Reject inconsistent evidence without destroying a healthy saved project.
    graph["edges"][0]["confidence"] = "inferred"
    upload(page, {"name": "bad.json", "mimeType": "application/json", "buffer": json.dumps(graph).encode()}, ".json")
    expect(page.get_by_role("alert")).to_contain_text("relationship")
    page.locator("#pick-saved").click()
    button(page, "Open").press("Enter")
    expect(button(page, "Export")).to_be_visible()
    command(page, "src/f1.ts")
    expect(button(page, "Source Preview")).to_be_enabled()
    assert traffic == [("GET", url)], traffic
    print("PASS legacy keyboard import, private save, portable round trip, decline replacement, invalid evidence and offline recovery", flush=True)


def source_free_names(page, url):
    page.goto(url)
    archive = io.BytesIO()
    with zipfile.ZipFile(archive, "w") as z:
        z.writestr("constructor", "PRIVATE_LINE")
        z.writestr("toString", "PRIVATE_LINE")
    upload(page, {"name": "names.zip", "mimeType": "application/zip", "buffer": archive.getvalue()})
    button(page, "Export").click()
    raw = download(page, "Download JSON")
    assert b"PRIVATE_LINE" not in raw
    page.keyboard.press("Escape")
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Import Another",exact=True).click()
    upload(page, {"name": "names.json", "mimeType": "application/json", "buffer": raw}, ".json")
    button(page, "Table View").click()
    for name in ("constructor", "toString"):
        button(page, "Inspect " + name).click()
        expect(button(page, "Source Preview")).to_be_disabled()
        page.keyboard.press("Control+k")
        page.get_by_label("Search commands and files").fill("/source")
        expect(page.get_by_role("dialog")).to_contain_text("No matches")
        page.keyboard.press("Escape")
    page.set_viewport_size({"width": 768, "height": 760})
    button(page, "Open file tree drawer").click()
    axe(page, "tablet source-free explorer")
    page.keyboard.press("Escape")
    expect(button(page, "Open file tree drawer")).to_be_focused()
    print("PASS source-free reserved names, command availability and tablet focus return", flush=True)
