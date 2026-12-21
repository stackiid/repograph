"""Local, gzip-served Home. Print lab traces. Never connects to a telemetry service."""
import gzip
import json
import os
import re
import threading
from http.server import BaseHTTPRequestHandler
from phase01 import ROOT, ThreadingHTTPServer, sync_playwright, expect

doc = (ROOT / "dist/index.html").read_bytes()
body = gzip.compress(doc, mtime=0)
scripts = b"\n".join(re.findall(b"<script>(.*?)</script>", doc, re.S))
assert 0 < len(gzip.compress(scripts)) <= 100000 and len(body) <= 500000


class Home(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path != "/repograph/":
            self.send_error(404)
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/html")
        self.send_header("Content-Encoding", "gzip")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "public, max-age=60")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass


def run(browser, url, width, latency, mbps):
    p = browser.new_page(viewport=dict(width=width, height=844), has_touch=width<600)
    client = p.context.new_cdp_session(p)
    client.send("Network.enable")
    client.send("Network.emulateNetworkConditions", dict(
        offline=False, latency=latency, downloadThroughput=int(mbps*125000), uploadThroughput=125000))
    p.add_init_script("""
      window.sample={lcp:0,cls:0,event:0};
      for(const type of ["largest-contentful-paint","layout-shift","event"]){
        new PerformanceObserver(list=>list.getEntries().forEach(e=>{
          if(type==="largest-contentful-paint")sample.lcp=e.startTime;
          if(type==="layout-shift"&&!e.hadRecentInput)sample.cls+=e.value;
          if(type==="event"&&e.interactionId)sample.event=Math.max(sample.event,e.duration);
        })).observe({type,buffered:true,durationThreshold:16});
      }
    """)
    calls=[]
    p.on("request",lambda r:calls.append(r.url))
    for warm in (False,True):
        calls.clear()
        if warm:
            p.goto("about:blank")
        p.goto(url)
        p.evaluate("document.fonts.ready")
        for _ in range(100):
            if p.evaluate("window.sample.lcp>0"):
                break
            p.wait_for_timeout(40)
        assert p.evaluate("window.sample.lcp>0")
        p.wait_for_timeout(220)
        p.locator("#next").click()
        expect(p.locator("#count")).to_have_text("2")
        p.wait_for_timeout(300)
        metrics=p.evaluate("""()=>({...sample,bytes:performance.getEntriesByType('navigation')[0].transferSize})""")
        assert calls==[url],calls
        print(json.dumps(dict(width=width,ms=latency,mbps=mbps,warm=warm,requests=calls,**metrics)),flush=True)
    p.close()


if __name__=="__main__":
    print(json.dumps(dict(body=len(body),js=len(gzip.compress(scripts)),uncompressed=len(doc))),flush=True)
    with ThreadingHTTPServer(("127.0.0.1",0),Home) as host,sync_playwright() as play:
        threading.Thread(target=host.serve_forever,daemon=True).start()
        browser=play.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
        base=f"http://127.0.0.1:{host.server_port}/repograph/"
        for width in (1440,390):
            for delay,speed in [(20,20),(150,1.6)]:
                for n in range(3):
                    run(browser,base,width,delay,speed)
        browser.close()
        host.shutdown()
