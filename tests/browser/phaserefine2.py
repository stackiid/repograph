"""Exercise scrolling, the return path, close icons and both sides of the page limit."""
import io
import os
import zipfile
from phase01 import ROOT, sync_playwright, expect, axe, upload
from phaseui01 import button
from major41_mixed import ready


def anchored(target, scroller):
    y = target.bounding_box()["y"]
    distance = scroller.evaluate("el=>{el.scrollTop=el.scrollHeight;return el.scrollTop}")
    assert distance > 0
    assert abs(target.bounding_box()["y"]-y) < 1


def site(p):
    for path, selector in [("index.html", ".mast"), ("import/index.html", ".import-head")]:
        p.goto((ROOT/"dist"/path).as_uri())
        header = p.locator(selector)
        expect(header).to_be_visible()
        p.evaluate("document.fonts.ready")
        p.evaluate("document.documentElement.style.scrollBehavior='auto'")
        anchored(header, p.locator("html"))


def strip(p):
    rail = p.locator("nav.ui-views:visible")
    expect(rail).to_be_visible()
    assert rail.evaluate("""nav=>{
        const items=[...nav.querySelectorAll('button')];
        const active=nav.querySelector('[aria-pressed=true]').getBoundingClientRect();
        const rect=nav.getBoundingClientRect();
        return items.every(b=>b.offsetTop===items[0].offsetTop) &&
          active.left>=rect.left-1 && active.right<=rect.right+1 &&
          nav.parentElement.getBoundingClientRect().bottom-active.bottom>=7;
    }""")


def settings(p, phone):
    button(p,"Settings" if phone else "Open project settings").click()
    field = p.locator("#ignored-dirs-input")
    expect(field).to_be_visible()
    assert field.evaluate("el=>el.rows>=5 && el.scrollHeight<=el.clientHeight+1")
    original = field.input_value()
    field.fill(original + ", vendor_folder"*24)
    assert field.evaluate("el=>el.scrollHeight<=el.clientHeight+1")
    field.fill(original)
    limit = p.locator("#max-archive-mb")
    limit.fill("63")
    limit.blur()
    restore = button(p,"Use 1 GB for local ZIPs")
    expect(restore).to_be_visible()
    box = limit.bounding_box()
    assert restore.bounding_box()["y"]-box["y"]-box["height"] >= 8
    restore.click()
    expect(limit).to_have_value("1000")
    close = button(p,"Close settings modal")
    anchored(close,p.locator(".ui-settings-body"))
    expect(close.locator("svg[data-icon=xmark]")).to_be_visible()
    if phone:
        assert close.bounding_box()["width"]>=44
    axe(p,"Refine 2 settings " + ("phone" if phone else "desktop"))
    close.click()


def workbench(p, phone):
    site(p)
    button(p,"Try isolated demo").click()
    ready(p)
    settings(p,phone)
    button(p,"Diagnostics").click()
    dialog = p.get_by_role("dialog",name="Project diagnostics")
    expect(dialog.locator("[data-stage]")).to_have_count(12)
    expect(dialog.locator("[data-stage=totalMs]")).to_contain_text("ms")
    assert dialog.evaluate("el=>el.scrollWidth<=el.clientWidth+1")
    button(dialog,"Review diagnostics").click()
    expect(button(dialog,"Download diagnostics")).to_be_disabled()
    anchored(dialog.locator("header"),dialog.locator(".diagnostics-body"))
    axe(p,"Refine 2 diagnostics " + ("phone" if phone else "desktop"))
    button(dialog,"Close").click()
    button(p,"Insights").click()
    insights = p.get_by_role("dialog",name="Project insights")
    button(insights,"Symbols").click()
    for screen in ("Risk map","Cycles","Metrics","Findings","Rules"):
        button(insights,screen).click()
        health = p.get_by_role("dialog",name="Architecture health")
        expect(health).to_be_visible()
        expect(insights).to_be_hidden()
        expect(button(health,screen)).to_have_attribute("aria-pressed","true")
        strip(p)
        if screen=="Risk map":
            expect(health.get_by_label("Filter risk map")).to_be_visible()
            axe(p,"Refine 2 architecture " + ("phone" if phone else "desktop"))
        button(health,"Back to Project insights").click()
        expect(button(insights,"Symbols")).to_have_attribute("aria-pressed","true")
    button(insights,"Close").click()
    button(p,"Legend").click()
    strip(p)
    button(p,"Shortcuts").click()
    strip(p)
    button(p,"Close").click()
    if not phone:
        p.locator(".react-flow__edge").first.press("Enter")
        strip_box=p.locator(".rg-why-strip")
        expect(strip_box).to_be_visible()
        assert strip_box.evaluate("""el=>{
            const btn=el.querySelector('button').getBoundingClientRect(),bar=el.getBoundingClientRect();
            return btn.top-bar.top>=8 && bar.bottom-btn.bottom>=8
        }""")
    print("PASS Refine 2 navigation, spacing, sticky headers, review and return",p.viewport_size)


def reading(p):
    data=io.BytesIO()
    with zipfile.ZipFile(data,"w",zipfile.ZIP_DEFLATED) as z:
        for count in (3000,3001):
            lines=["// row "+str(i) for i in range(1,count+1)]
            lines[2989]=""
            z.writestr(f"src/rows{count}.ts","\r\n".join(lines))
    p.goto((ROOT/"dist/import/index.html").as_uri())
    upload(p,dict(name="rows.zip",mimeType="application/zip",buffer=data.getvalue()))
    ready(p)
    for count in (3000,3001):
        p.locator(f'.tree-entry[data-file="src/rows{count}.ts"]').click()
        button(p,"Source Preview").click()
        reader=p.locator(".source-dialog")
        expect(reader).to_be_visible()
        if count==3000:
            expect(button(reader,"Next page")).to_have_count(0)
            expect(button(reader,"Previous page")).to_have_count(0)
            reader.locator(".source-scroll").evaluate("el=>el.scrollTop=el.scrollHeight")
            expect(button(reader,"Select line 3000")).to_be_in_viewport()
        else:
            button(reader,"Next page").click()
            expect(reader.locator("[aria-current] pre")).to_have_text("// row 2991")
            button(reader,"Previous page").click()
        reader.get_by_role("spinbutton").fill(str(count))
        button(reader,"Go to line").click()
        expect(reader.locator("[aria-current] pre")).to_have_text("// row "+str(count))
        expect(reader.locator("[aria-current] pre")).to_be_in_viewport()
        assert reader.locator("pre").count()<150
        button(reader,"Close source preview").click()
    print("PASS Refine 2 whole pages, natural breaks, scroll and late jumps")


if __name__=="__main__":
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN"))
        for w,h in [(1366,720),(360,780)]:
            phone=w<600
            page=browser.new_page(viewport=dict(width=w,height=h),has_touch=phone,
                color_scheme="dark" if phone else "light", reduced_motion="reduce")
            page.set_default_timeout(9000)
            workbench(page,phone)
            page.close()
        reading(browser.new_page(reduced_motion="reduce"))
        browser.close()
