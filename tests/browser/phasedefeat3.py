"""Read-only local review and handoff on both extracted applications."""
import sys,io,json,os,re,tempfile
from pathlib import Path
from pypdf import PdfReader
from phasedefeat2 import ROOT,openpage,save_screen,button,archive,upload,ready,expect,sync_playwright,axe

marker="CONFIDENTIAL_X194"
old={"lib/cost.ts":"export function cost(){return 2}\nexport function keep(){return 3}",
     "main.ts":"import {cost} from './lib/cost';\nexport function run(){return cost()}",
     "cart.test.ts":"import {run} from './main';run()",
     "src/"+marker+".ts":"// "+marker}
new={**old,"lib/cost.ts":old["lib/cost.ts"].replace("2","1"),"new.ts":"import './main'"}

def attachment(p,label,filename,value):
    p.get_by_label(label,exact=True).set_input_files(dict(name=filename,mimeType="text/plain",buffer=value.encode("utf8")))

def press(p,text):
    b=button(p,text)
    b.focus()
    b.press("Enter")

def fetch(p,text):
    with p.expect_download() as ev:press(p,text)
    return Path(ev.value.path()).read_bytes()

def review(b,url,private):
    p,traffic=openpage(b,url)
    if private and os.getenv("AXE_JS"):p.evaluate(Path(os.environ["AXE_JS"]).read_text()+"\n;void 0")
    p.context.set_offline(True)
    upload(p,archive(new))
    ready(p)
    press(p,"Insights")
    expect(p.locator(".cr")).to_have_count(0)
    press(p,"Review changes")
    content=p.locator(".cr")
    expect(content).to_contain_text("Inspect candidate")
    p.get_by_label("Open base ZIP or snapshot").set_input_files(archive(old))
    expect(button(p,"Compare revisions")).to_be_enabled(timeout=45000)
    press(p,"Swap revisions")
    press(p,"Swap revisions")
    content.locator("summary",has_text="Optional evidence").click()
    attachment(p,"Unified Git diff","scope.diff","--- a/lib/cost.ts\n+++ b/lib/cost.ts\n@@ -1 +1 @@\n-export function cost(){return 2}\n+export function cost(){return 1}")
    attachment(p,"LCOV tracefile","lines.info","TN:"+marker+"\nSF:lib/cost.ts\nDA:1,7\nend_of_record")
    attachment(p,"History summary v1","times.json",json.dumps({"version":1,"commits":[{"order":1,"month":"2026-03","email":marker,"files":[{"path":"lib/cost.ts","additions":1,"deletions":1}]}]}))
    content.locator("summary",has_text="Optional evidence").click()
    if private:
        for w in [360,768,1440]:
            p.set_viewport_size({"width":w,"height":920})
            assert p.evaluate("document.body.scrollWidth<=innerWidth")
            assert content.evaluate("e=>e.scrollWidth<=e.clientWidth+2"),w
            if w==360:save_screen(p,"review-phone")
        axe(p,"Review inputs")
    press(p,"Compare revisions")
    expect(content.locator(".cr-total")).to_contain_text("Two revisions",timeout=30000)
    expect(content).to_contain_text("Declaration edited cost")
    expect(content).to_contain_text("Patch match")
    save_screen(p,"review-delta")
    if not private:axe(p,"Review changes")
    content.get_by_role("button",name=re.compile("^Impact ·")).click()
    expect(content).to_contain_text("call of cost")
    content.get_by_role("button",name=re.compile("^Tests ·")).click()
    expect(content).to_contain_text("Transitive dependency")
    expect(content).to_contain_text("Measured line hits")
    card=content.locator(".cr-card").first
    card.get_by_role("button",name=re.compile("^Source")).first.click()
    expect(card.locator(".cr-code")).to_contain_text("run()")
    press(card,"Back to finding")
    expect(card.get_by_role("button",name=re.compile("^Source")).first).to_be_focused()
    card.locator("summary",has_text="Decision").click()
    expect(button(card,"Accepted with reason")).to_be_disabled()
    card.get_by_label("Private reason").fill(marker)
    press(card,"Accepted with reason")
    expect(card.locator("summary",has_text="Decision")).to_contain_text("Accepted with reason")
    press(p,"Impact")
    press(p,"Review changes")
    expect(card.locator("summary",has_text="Decision")).to_contain_text("Accepted with reason")
    if private:axe(p,"Test shortlist and decision")
    content.locator("summary",has_text="Export review").click()
    press(p,"Preview review")
    raw=fetch(p,"Review JSON")
    md=fetch(p,"Markdown")
    assert json.loads(raw)["scope"]=="Redacted"
    assert b"Accepted with reason" in raw
    printout=p.pdf(format="A4",print_background=True)
    pdf="\n".join(page.extract_text() for page in PdfReader(io.BytesIO(printout)).pages)
    assert "RepoGraph change review" in pdf and "Candidate" in pdf,pdf[:250]
    for val in [raw.decode(),md.decode(),pdf]:
        assert all(m not in val for m in [marker,"cost.ts","cart.test","return cost","SF:","@@ -1","shop.zip"]),val[:200]
    if private:
        axe(p,"Review output")
        if os.getenv("RG_EXAMPLE"):
            for ext,body in [("json",raw),("md",md),("pdf",printout)]:Path(os.environ["RG_EXAMPLE"],"sanitized."+ext).write_bytes(body)
    content.get_by_label("Include sensitive project paths",exact=False).check()
    press(p,"Preview review")
    paths=fetch(p,"Review JSON")
    content.locator("summary",has_text="Export review").click()
    content.locator("summary",has_text="Open offline review").click()
    attachment(p,"Choose a review JSON","notes.json",raw.decode())
    expect(content).to_contain_text("Automatic jumps disabled")
    attachment(p,"Choose a review JSON","locations.json",paths.decode())
    press(p,"Match current map")
    expect(content).to_contain_text("Matching candidate")
    expect(content.locator(".cr-imported .cr-peek").first).to_be_visible()
    other=json.loads(paths)
    other["key"]="0"*64
    attachment(p,"Choose a review JSON","old.json",json.dumps(other))
    press(p,"Match current map")
    expect(content).to_contain_text("Revision mismatch")
    content.locator("summary",has_text="Open offline review").click()
    content.locator("summary",has_text="Optional evidence").click()
    attachment(p,"Unified Git diff","bad.diff","--- a/../outside\n+++ b/a\n@@ -1 +1 @@\n-a\n+b")
    press(p,"Compare revisions")
    expect(content.get_by_role("alert")).to_contain_text("Unsafe path")
    assert not traffic,traffic
    assert p.evaluate("()=>![JSON.stringify(localStorage),JSON.stringify(sessionStorage),location.href].some(v=>v.includes('CONFIDENTIAL_X194'))")
    p.keyboard.press("Escape")
    expect(button(p,"Insights")).to_be_visible()
    print("PASS",private,len(raw),len(md),len(pdf),"redaction, local jumps, unsafe patch, return focus and no attempts",flush=True)
    p.close()

if __name__=="__main__":
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN"))
        for site in ["private-dist/index.html","dist/import/index.html"]:
            review(b,(ROOT/site).as_uri(),site.startswith("private"))
        b.close()
