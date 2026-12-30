from retention import keep_source
from ui_controls import pick_choice, decide
"""Persist a real ZIP, projections, views and recovery. Inject browser failures."""
import json
import os
from pathlib import Path
from phase01 import upload, repository, expect, axe


def database(page, script):
    return page.evaluate("""async () => new Promise((resolve,reject)=>{
      const req=indexedDB.open("repograph_local_db",1);
      req.onsuccess=()=>{const db=req.result,tx=db.transaction('workspaces','readwrite');
      const store=tx.objectStore('workspaces');
      const get=store.getAll(); get.onsuccess=()=>{
       const rows=get.result;const book=rows.find(r=>Array.isArray(r.id));
       const workspace=rows.find(r=>typeof r.id==='string');""" + script + """
      };tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>reject(tx.error)}
    })""")


def check_workspaces(page, url):
    btn=lambda name:page.get_by_role("button",name=name,exact=True)
    title=lambda name:page.get_by_label(name,exact=True)
    esc=lambda:page.keyboard.press("Escape")
    dashboard=page.get_by_role("region",name="Project dashboard")
    panel=page.get_by_role("dialog")
    query=page.get_by_role("searchbox").first
    def download(label):
        with page.expect_download() as info:
            btn(label).click()
        return json.loads(Path(info.value.path()).read_bytes())
    page.goto(url)
    page.locator("#pick-saved").click()
    expect(dashboard).to_contain_text("No saved projects")
    upload(page,repository())
    pick_choice(title("Graph layout algorithm"), "radial")
    btn("Table View").click()
    page.get_by_role("row").filter(has_text="main.ts").first.click()
    query.fill("main.ts")
    btn("Saved views").click()
    btn("Save project locally").click()
    keep_source(page)
    expect(btn("Save view")).to_be_visible()
    title("View name").fill("Entry")
    panel.get_by_role("textbox",name="Notes").fill("Audit <script> & imports")
    title("Tags (comma separated)").fill("graph, main")
    btn("Save view").click()
    expect(panel).to_contain_text("View saved.")
    expect(panel).to_contain_text("#graph")
    btn("Edit").click()
    title("View name").fill("Review")
    btn("Save changes").click()
    expect(panel).to_contain_text("Review")
    data=download("Export views")
    assert data["version"]==2 and len(data["views"])==1
    view=data["views"][0]
    assert view["selected"]=="src/main.ts" and view["layout"]=="radial" and view["tags"]==["graph","main"]
    assert view["name"]=="Review" and view["filter"]["searchQuery"]=="main.ts" and "sourceContents" not in data
    axe(page,"view editor")
    esc()
    query.fill("lib.ts")
    pick_choice(title("Graph layout algorithm"), "circular")
    btn("Saved views").click()
    panel.get_by_role("textbox",name="Notes").fill("Draft details")
    panel.get_by_role("checkbox",name="Autosave view recovery for this session").check()
    expect(panel).to_contain_text("Recovery draft saved.")
    panel.get_by_role("textbox",name="Notes").fill("Final draft details")
    expect(panel).to_contain_text("Recovery draft pending")
    expect(panel).to_contain_text("Recovery draft saved.")
    page.reload()
    for token in ("engineering","3 files","1 link","typescript","markdown","Recovery draft","Saved views · 1","Analyzed"):
        expect(dashboard).to_contain_text(token)
    axe(page,"saved project dashboard")
    if os.getenv("RG_CHECKS"):
        dashboard.screenshot(path=os.path.join(os.environ["RG_CHECKS"],"dashboard.png"))
    btn("Review").click()
    expect(query).to_have_value("main.ts")
    expect(title("Graph layout algorithm")).to_have_attribute("data-selected", "radial")
    btn("Saved views").click()
    previous = panel.get_by_role("checkbox",name="Autosave view recovery for this session")
    previous.click()
    decide(page, False, "Replace recovery draft")
    expect(previous).not_to_be_checked()
    btn("Recover view").click()
    expect(query).to_have_value("lib.ts")
    expect(title("Graph layout algorithm")).to_have_attribute("data-selected", "circular")
    btn("Saved views").click()
    expect(panel.get_by_role("textbox",name="Notes")).to_have_value("Final draft details")
    btn("Discard draft").click()
    decide(page, False, "Discard recovery draft")
    expect(btn("Recover view")).to_be_visible()
    expect(btn("Discard draft")).to_be_focused()
    btn("Discard draft").press("Enter")
    decide(page, True, "Discard recovery draft")
    expect(panel).to_contain_text("Draft discarded.")
    page.evaluate("""() => {window.put=IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put=function(){throw new DOMException('Quota full','QuotaExceededError')}}""")
    auto = panel.get_by_role("checkbox",name="Autosave view recovery for this session")
    auto.check()
    expect(panel.get_by_role("alert")).to_contain_text("quota")
    expect(auto).not_to_be_checked()
    expect(btn("Recover view")).to_have_count(0)
    title("View name").fill("Should fail")
    btn("Save view").click()
    expect(panel.get_by_role("alert")).to_contain_text("quota")
    page.evaluate("()=>{IDBObjectStore.prototype.put=window.put}")
    database(page, "book.book.revision++;store.put(book);")
    btn("Save view").click()
    expect(panel.get_by_role("alert")).to_contain_text("another tab")
    draft=download("Download view draft")
    assert draft["kind"]=="view" and draft["draft"]["form"]["name"]=="Should fail"
    assert "sourceContents" not in json.dumps(draft)
    btn("Refresh views").click()
    expect(panel).to_contain_text("Review")
    print("PASS view create, rename, selection, export, reload, autosave, revision conflict and quota rollback",flush=True)
    database(page,"""const old=book.book.views[0];old.selected="gone.ts";
      delete old.notes;delete old.tags;
      store.put({id:book.id,book:{version:1,views:[old]}});""")
    page.reload()
    btn("Review").click()
    expect(page.get_by_text("Some saved references",exact=False).first).to_be_visible()
    btn("Saved views").click()
    btn("Edit").click()
    expect(panel.get_by_role("textbox",name="Notes")).to_have_value("")
    panel.get_by_role("textbox",name="Notes").fill("Migrated")
    btn("Save changes").click()
    expect(panel).to_contain_text("Migrated")
    btn("Delete").click()
    decide(page, False, "Delete saved view")
    expect(panel).to_contain_text("Migrated")
    btn("Delete").click()
    decide(page, True, "Delete saved view")
    expect(panel).to_contain_text("No named views")
    page.reload()
    database(page,"store.put({id:'damaged',graph:null});")
    page.reload()
    expect(page.get_by_role("alert")).to_contain_text("could not be validated")
    btn("Limits and privacy").click()
    expect(panel.get_by_role("progressbar",name="Site storage usage")).to_be_visible()
    axe(page,"storage manager")
    page.evaluate("()=>Object.defineProperty(navigator,'storage',{value:undefined,configurable:true})")
    btn("Refresh storage").click()
    expect(panel).to_contain_text("Browser storage estimate unavailable")
    assert download("Export analysis")["sourceContents"]=={}
    btn("Remove damaged record").click()
    decide(page, True, "Remove damaged record")
    expect(btn("Remove damaged record")).to_have_count(0)
    esc()
    expect(btn("Open")).to_be_visible()
    page.context.set_offline(True)
    expect(dashboard).to_contain_text("Offline")
    page.context.set_offline(False)
    page.set_viewport_size({"width":375,"height":780})
    assert dashboard.evaluate("el=>el.scrollWidth<=el.clientWidth+1")
    btn("Open").click()
    btn("Saved views").click()
    expect(btn("Save view")).to_be_visible()
    assert panel.evaluate("el=>el.scrollWidth<=el.clientWidth+1")
    axe(page,"mobile saved views")
    esc()
    page.reload()
    btn("Limits and privacy").click()
    btn("Delete project").click()
    decide(page, True, "Delete saved project")
    expect(btn("Delete project")).to_have_count(0)
    esc()
    page.locator("#pick-saved").click()
    expect(dashboard).to_contain_text("No saved projects")
    print("PASS stale view migration, confirmed deletion, damaged record isolation, analysis export, mobile and offline",flush=True)
