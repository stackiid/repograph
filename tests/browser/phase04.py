from retention import keep_source
from ui_controls import pick_choice
"""Exercise Phase 4 on a production single-file deployment in a fresh browser."""
import functools
import io
import os
import re
import tempfile
import threading
import zipfile
from pathlib import Path
from urllib.parse import urlparse
from phase01 import Handler, ROOT, upload, expect, sync_playwright, ThreadingHTTPServer, axe
from renderer import layered


def fixture():
    sources = {
        "src/main.ts": "import './features/ui/a';",
        "src/features/ui/a.ts": "import '../../db/io';import './b';export function greet(){}",
        "src/features/ui/b.ts": "import '../../db/io'",
        "src/db/io.ts": "import '../features/ui/a'",
        "src/db/package.json": "{}",
        "README.md": "# Not connected",
    }
    data = io.BytesIO()
    with zipfile.ZipFile(data, "w", zipfile.ZIP_DEFLATED) as archive:
        for name, text in sources.items():
            archive.writestr(name, text)
    return {"name":"explore.zip","mimeType":"application/zip","buffer":data.getvalue()}


def check(browser, url):
    page = browser.new_page(viewport={"width":1440,"height":950}, reduced_motion="reduce")
    page.set_default_timeout(6000)
    errors, requests = [], []
    page.on("pageerror",lambda error: errors.append(str(error)))
    page.on("request",lambda request: requests.append(request.url))
    page.emulate_media(color_scheme="dark")
    page.goto(url)
    upload(page, fixture())
    dialog = page.get_by_role("dialog")
    btn = lambda name: page.get_by_role("button",name=name,exact=True)
    db = lambda name: dialog.get_by_role("button",name=name,exact=True)
    press = page.keyboard.press
    nodes=page.locator(".react-flow__node-fileNode")
    edges=page.locator(".react-flow__edge")
    layout=page.get_by_label("Graph layout algorithm")
    query=page.get_by_role("searchbox").first
    expect(nodes).to_have_count(6)
    expect(edges).to_have_count(5)
    for mode in ["hierarchical","directory","radial","tree","circular"]:
        pick_choice(layout, mode)
        page.wait_for_timeout(160)
        expect(nodes).to_have_count(6)
        expect(edges).to_have_count(5)
        boxes=nodes.evaluate_all("els=>els.map(el=>el.getBoundingClientRect().toJSON())")
        for i,a in enumerate(boxes):
            assert a["width"]>0
            for b in boxes[i+1:]:
                assert a["right"]<=b["left"] or b["right"]<=a["left"] or a["bottom"]<=b["top"] or b["bottom"]<=a["top"], mode
    print("PASS five layouts without card overlap",flush=True)
    query.focus()
    press("Control+k")
    expect(dialog).to_have_count(0)
    query.fill("in:bad")
    expect(page.get_by_role("alert")).to_contain_text("number")
    expect(nodes).to_have_count(0)
    query.fill("lang:typescript symbol:greet edge:import out:>=2")
    expect(nodes).to_have_count(1)
    btn("Reset all").click()
    expect(nodes).to_have_count(6)
    btn("Shortcut help").focus()
    press("Control+k")
    inp=dialog.get_by_role("textbox")
    expect(inp).to_be_focused()
    inp.fill("src/features/ui/a.ts")
    press("ArrowDown")
    expect(dialog.get_by_role("button").first).to_be_focused()
    press("Enter")
    expect(page.get_by_label("Selected module inspector")).to_contain_text("a.ts")
    btn("Focus Neighbors").click()
    direction=page.get_by_role("combobox",name="Direction",exact=True)
    pick_choice(direction, "outgoing")
    expect(nodes).to_have_count(3)
    pick_choice(direction, "incoming")
    btn("2 hops").click()
    expect(nodes).to_have_count(4)
    btn("Exit Focus").click()
    expect(nodes).to_have_count(6)
    btn("/ features").click()
    expect(nodes).to_have_count(2)
    btn("All files").click()
    btn("Center viewport on selected node").click()
    page.wait_for_timeout(350)
    selected=nodes.filter(has_text="SEL").first.bounding_box()
    flow=page.locator(".react-flow").first.bounding_box()
    assert abs(selected["x"]+selected["width"]/2-flow["x"]-flow["width"]/2)<8,(flow,selected)
    print("PASS query validation, keyboard palette, directions, depth, reset, breadcrumbs and fit",flush=True)
    btn("Explore").click()
    db("Pin selection").click()
    dialog.get_by_label("Bookmark name").fill("Home")
    db("Add bookmark").click()
    db("Rename Home").click()
    dialog.get_by_label("Bookmark name").fill("Start")
    db("Save name").click()
    expect(dialog).to_contain_text("Start")
    expect(dialog.get_by_label("Bookmark name")).to_be_focused()
    press("Escape")
    expect(btn("Explore")).to_be_focused()
    btn("Groups").click()
    pick_choice(dialog.get_by_label("Group by"), "package")
    db("Fold src/db (2)").click()
    expect(dialog).to_contain_text("1 visible group")
    pick_choice(dialog.get_by_label("Group by"), "feature")
    db("Fold all").click()
    db("Inspect src/features/ui (2)").click()
    expect(dialog).to_contain_text("Internal links (1)")
    expect(dialog).to_contain_text("Boundary links (4)")
    press("Escape")
    expect(dialog).to_have_count(0)
    expect(nodes).to_have_count(5)
    expect(edges).to_have_count(3)
    edge=edges.filter(has_text="x2").first
    expect(page.locator(".graph-countdown")).to_have_count(0,timeout=15000)
    edge.focus()
    expect(edge).to_be_focused()
    press("Enter")
    expect(dialog).to_contain_text("Contributing links (2)")
    dialog.get_by_role("button").filter(has_text="b.ts to src/db").click()
    expect(page.get_by_label("Relationship evidence inspector")).to_contain_text("b.ts")
    expect(edges).to_have_count(5)
    print("PASS package, feature, internal, aggregate and contributor inspection",flush=True)
    page.get_by_role("tab",name="Path").click()
    pick_choice(page.locator("#path-from-select"), "src/main.ts")
    pick_choice(page.locator("#path-to-select"), "src/db/io.ts")
    expect(page.get_by_text(re.compile("Shortest Path Found"))).to_contain_text("2 hops")
    expect(nodes.filter(has_text="#3")).to_have_count(1)
    expect(edges.filter(has_text="PATH")).to_have_count(2)
    expect(page.locator(".react-flow__edge.animated")).to_have_count(0)
    ck=page.get_by_role("checkbox",name="Static Import",exact=True)
    ck.uncheck()
    expect(page.get_by_text(re.compile("No directed"))).to_be_visible()
    ck.check()
    btn("Show entire trace and clear file filters").click()
    btn("Clear trace").click()
    page.get_by_role("tab",name="Files").click()
    query.fill("README.md")
    nodes.first.focus()
    press("Enter")
    btn("Back in history").click()
    expect(page.get_by_label("Selected module inspector")).to_contain_text("a.ts")
    expect(query).to_have_value("")
    btn("Forward in history").click()
    expect(page.get_by_label("Selected module inspector")).to_contain_text("README")
    btn("Back in history").click()
    btn("View").click()
    settings={"Node style":"outline","Edge style":"straight","Link labels":"selection","Spacing":"wide","Density":"compact","Detail level":"full"}
    for key,value in settings.items():
        pick_choice(dialog.get_by_role("combobox",name=key,exact=True), value)
    axe(page,"appearance dark")
    press("Escape")
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Switch to light theme",exact=True).click()
    btn("Legend").click()
    expect(dialog.get_by_role("region",name="Graph visual legend")).to_be_visible()
    expect(dialog.locator("svg:not([data-icon])")).to_have_count(6)
    expect(dialog.get_by_role("region",name="Graph visual legend").locator("svg[data-icon]")).to_have_count(10)
    expect(dialog.locator(".ui-close svg[data-icon=xmark]")).to_have_count(1)
    for state in ["confirmed","inferred","unresolved","unsupported"]:
        expect(dialog).to_contain_text("state:"+state)
    axe(page,"legend light")
    press("Escape")
    page.wait_for_timeout(250)
    axe(page,"graph light")
    btn("Save").click()
    keep_source(page)
    expect(btn("Saved")).to_be_visible()
    page.reload()
    btn("Open").click()
    expect(layout).to_have_attribute("data-selected", "circular")
    btn("View").click()
    for key,value in settings.items():
        expect(dialog.get_by_role("combobox",name=key,exact=True)).to_have_attribute("data-selected", value)
    db("Navigation").click()
    expect(dialog).to_contain_text("Pins (1")
    expect(dialog).to_contain_text("History (2")
    db("Start · src/features/ui/a.ts").click()
    expect(nodes.filter(has_text="PIN")).to_have_count(1)
    btn("Explore").click()
    db("Remove Start").click()
    db("Unpin").click()
    db("Clear history").click()
    expect(dialog).to_contain_text("Bookmarks (0")
    expect(db("Navigation")).to_be_focused()
    press("Escape")
    expect(dialog).to_have_count(0)
    print("PASS path filters, reduced motion, history, preference and bookmark reopen/removal",flush=True)
    page.set_viewport_size({"width":375,"height":740})
    btn("Legend").click()
    for title in ["Navigation","Groups","Appearance","Legend","Shortcuts"]:
        db(title).click()
        assert dialog.evaluate("e=>e.scrollWidth<=e.clientWidth&&e.querySelector('section').scrollWidth<=e.querySelector('section').clientWidth+1"),title
    axe(page,"mobile shortcuts")
    press("Escape")
    expect(btn("Legend")).to_be_focused()
    btn("View").click()
    db("Reset appearance").click()
    press("Escape")
    page.set_viewport_size({"width":1440,"height":950})
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Import Another",exact=True).click()
    upload(page,layered(400))
    expect(nodes).to_have_count(20,timeout=20000)
    expect(page.locator("footer")).to_contain_text("400/400")
    expect(page.locator("footer")).to_contain_text("760/760")
    btn("Table View").click()
    expect(page.locator("tbody tr")).to_have_count(400)
    btn("Graph Canvas").click()
    query.fill("n0.ts")
    expect(nodes).to_have_count(1)
    expect(nodes.first).to_contain_text("n0.ts")
    query.fill("")
    expect(nodes).to_have_count(20)
    btn("Explore").click()
    expect(dialog).to_contain_text("Bookmarks (0")
    print("PASS mobile dialog, project isolation, adaptive overview, full table and search recovery")
    assert not errors,errors
    assert not [r for r in requests if urlparse(r).scheme in ("http","https") and not r.startswith(url)],requests
    page.close()
def main():
    with tempfile.TemporaryDirectory() as staging:
        subdir=Path(staging,"repograph")
        subdir.mkdir()
        (subdir/"index.html").write_bytes((ROOT/"dist/import/index.html").read_bytes())
        with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Handler,directory=staging)) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            with sync_playwright() as pw:
                browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
                print("Chromium",browser.version,flush=True)
                check(browser,f"http://127.0.0.1:{server.server_port}/repograph/")
                browser.close()
            server.shutdown()


if __name__=="__main__":
    main()
