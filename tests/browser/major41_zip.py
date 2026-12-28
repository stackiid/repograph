"""Opt-in production checks for actual 1 GB files, including working set pressure."""
import os, tempfile, time, json, threading
from pathlib import Path
from phase01 import ROOT, upload, expect, sync_playwright
from phaseui01 import button
from large_zip_fixture import GB, make

class Memory:
    # CDP lists Chromium's own renderer PIDs. Record largest RSS including workers.
    def __init__(self,b):
        self.client=b.new_browser_cdp_session()
    def start(self):
        self.stop=threading.Event()
        pids=[p["id"] for p in self.client.send("SystemInfo.getProcessInfo")["processInfo"] if p["type"]=="renderer"]
        self.peak=0
        def watch():
            while not self.stop.wait(.06):
                for pid in pids:
                    try:
                        k=Path(f"/proc/{pid}/status").read_text().split("VmRSS:")[1].split()[0]
                        self.peak=max(self.peak,int(k))
                    except (OSError,IndexError): pass
        threading.Thread(target=watch,daemon=True).start()
        self.t=time.monotonic()
    def finish(self,label):
        self.stop.set()
        print(label,round(time.monotonic()-self.t,2),"seconds including presentation if applicable, peak renderer RSS MiB",round(self.peak/1024,1) if self.peak else "unavailable",flush=True)

def run():
    with tempfile.TemporaryDirectory() as d,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
        errors=[]
        m=Memory(browser)
        def fresh():
            p=browser.new_page(reduced_motion="reduce")
            p.set_default_timeout(90000)
            p.on("pageerror",lambda e:errors.append(str(e)))
            p.on("crash",lambda *_:errors.append("crash"))
            p.on("request",lambda r:errors.append(r.url) if r.url.startswith("http") else None)
            p.goto((ROOT/"dist/import/index.html").as_uri())
            return p
        p=fresh()
        def loaded():
            expect(p.locator(".ui-workbar")).to_be_visible(timeout=90000)
            expect(p.locator(".graph-countdown")).to_have_count(0,timeout=20000)
        for n in [GB+1,GB-1,GB]:
            path=make(Path(d)/f"asset{n}.zip",n)
            m.start()
            upload(p,path)
            if n>GB:
                expect(p.get_by_text("Archive exceeds",exact=False).first).to_be_visible(timeout=20000)
                m.finish("Rejected 1 GB + 1")
            else:
                if n<GB:
                    button(p.get_by_role("alertdialog"),"Cancel").click()
                    expect(p.get_by_role("alertdialog")).to_have_count(0)
                    upload(p,path)
                button(p,"Analyze ZIP").click()
                loaded()
                m.finish(n)
                button(p,"Export").click()
                with p.expect_download() as down:button(p,"Download JSON").click()
                g=json.loads(down.value.path().read_bytes())
                assert sorted(x["path"] for x in g["nodes"])==["helper.py","main.py"]
                assert [(e["source"],e["target"]) for e in g["edges"]]==[("main.py","helper.py")]
                assert not g["sourceContents"]
                assert {t["id"] for n in g["nodes"] for t in n.get("technologies",[])}=={"numpy"}
                p.keyboard.press("Escape")
                if n==GB:
                    button(p,"Update ZIP").click()
                    m.start()
                    p.get_by_label("Revision ZIP").set_input_files(path)
                    button(p,"Analyze ZIP").click()
                    expect(p.get_by_text("Rebuilt all links.",exact=False).first).to_be_visible(timeout=90000)
                    m.finish("Update 1 GB")
                p.close()
                p=fresh()
            path.unlink()
        path=make(Path(d)/"heavy.zip",GB,True)
        upload(p,path)
        button(p,"Analyze limited scope").click()
        expect(p.get_by_role("alertdialog")).to_have_count(0)
        cancel_start=time.monotonic()
        button(p,"Cancel").first.click(timeout=6000)
        expect(p.get_by_text("Import cancelled.",exact=False).first).to_be_visible()
        print("Cancelled to recovery",round(1000*(time.monotonic()-cancel_start),1),"ms",flush=True)
        expect(p.locator(".ui-workbar")).to_have_count(0)
        m.start()
        upload(p,path)
        button(p,"Analyze limited scope").click()
        loaded()
        m.finish("1 GB code-heavy")
        status=p.locator("body").inner_text()
        assert all(s in status for s in ("152/152","1/1","6 excluded")),status[-250:]
        print(status[-200:],flush=True)
        assert not errors,errors
        browser.close()
        print("PASS large ZIP, integrity, cancellation, retry and update",flush=True)
if __name__=="__main__":run()
