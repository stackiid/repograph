import os
import re
from phase01 import expect, axe, repository, upload


def accessibility(page,url,traffic):
    button=lambda label:page.get_by_role("button",name=label,exact=True)
    key=page.keyboard.press
    page.emulate_media(color_scheme="dark")
    page.goto(url)
    if os.getenv("RG_READER"):
        page.add_script_tag(path=os.environ["RG_READER"])

    def read(selector, required, n):
        if not os.getenv("RG_READER"):
            print("Virtual screen reader not run. Set RG_READER to the QA bundle.", flush=True)
            return
        text=page.evaluate("""async ([selector,n])=>{
          const sr=Guidepup.virtual;
          await sr.start({container:document.querySelector(selector)});
          try {
            for(let i=0;i<n && await sr.lastSpokenPhrase()!=="end of document";i++)await sr.next();
            return (await sr.spokenPhraseLog()).join("\\n");
          } finally { await sr.stop(); }
        }""",[selector,n])
        for phrase in required:
            assert phrase in text,(phrase,text[:400])

    key("Tab")
    expect(page.get_by_role("link", name="RepoGraph home")).to_be_focused()
    key("Tab")
    coverage = page.get_by_role("link", name="Coverage", exact=True)
    expect(coverage).to_be_focused()
    expect(coverage).to_have_attribute("href", "../coverage/")
    key("Tab")
    expect(button("Limits and privacy")).to_be_focused()
    key("Enter")
    read("[role=dialog]",["Settings, safety limits","checkbox, Strict Local-Only Mode"],15)
    key("Shift+Tab")
    expect(button("Clear Local Data")).to_be_focused()
    key("Tab")
    expect(button("Close settings modal")).to_be_focused()
    key("Escape")
    expect(button("Limits and privacy")).to_be_focused()
    upload(page,repository())
    expect(button("Table View")).to_be_visible()
    key("Tab")
    expect(button("Skip to graph controls")).to_be_focused()
    key("Enter")
    expect(button("Table View")).to_be_focused()
    axe(page,"keyboard canvas")
    key("Enter")
    key("Tab")
    expect(button("Source")).to_be_focused()
    key("Tab")
    expect(button("Full screen graph")).to_be_focused()
    key("Tab")
    expect(page.get_by_role("region",name="Project table")).to_be_focused()
    key("Tab")
    expect(page.locator(".file-matrix summary").first).to_be_focused()
    key("Enter")
    link=page.get_by_role("button",name="src/main.ts to src/lib.ts")
    expect(link).to_be_visible()
    key("Tab")
    expect(link).to_be_focused()
    item=button("Inspect src/main.ts")
    item.focus()
    key("Space")
    expect(item).to_have_attribute("aria-pressed","true")
    expect(page.locator(".sr-only[role=status]")).to_contain_text("Selected file src/main.ts")
    read("table",["columnheader, File Path","button, Inspect src/main.ts, pressed"],70)
    page.get_by_role("tab",name="Files").focus()
    for k,label in [("ArrowLeft","Health"),("Home","Files"),("ArrowRight","Search code"),("End","Health")]:
        key(k)
        tab=page.get_by_role("tab",name=re.compile(label))
        expect(tab).to_be_focused()
        expect(tab).to_have_attribute("aria-selected","true")
        assert tab.evaluate("el=>parseFloat(getComputedStyle(el).outlineWidth)>=2")
    read("[role=tablist]",["tab, Files","tab, Health, selected"],8)
    key("Control+k")
    expect(page.get_by_role("dialog",name="Command palette")).to_be_visible()
    key("Escape")
    expect(tab).to_be_focused()
    button("Source Preview").focus()
    key("Enter")
    read("[role=dialog]",["Read-only source preview","Close source preview"],12)
    key("Escape")
    expect(button("Source Preview")).to_be_focused()
    page.get_by_role("button",name="More",exact=True).click()
    page.get_by_role("menuitem",name="Switch to light theme",exact=True).click()
    axe(page,"light matrix and inspector")
    assert page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
    assert not page.locator(".react-flow__edge.animated").count()
    page.set_viewport_size({"width":390,"height":844})
    button("Open file tree drawer").focus()
    key("Enter")
    dialog=page.get_by_role("dialog",name="Project explorer")
    expect(dialog).to_be_visible()
    expect(dialog.get_by_role("button",name="Close",exact=True)).to_be_focused()
    key("Tab")
    expect(dialog.get_by_role("tab",name=re.compile("Files"))).to_be_focused()
    axe(page,"mobile explorer dialog")
    # A labeled rail tab must not open a delayed tooltip that consumes Escape.
    page.wait_for_timeout(500)
    expect(page.get_by_role("tooltip")).to_have_count(0)
    key("Escape")
    expect(button("Open file tree drawer")).to_be_focused()
    if os.getenv("RG_READER"):
        print("PASS virtual screen reader settings, table, tabs and source",flush=True)
