"""Check every decision surface offline. No user inputs."""
from phasedefeat3 import *
import argparse,zipfile
def test(b,site,edition,i,out):
    p=b.new_page(viewport=dict(width=1440,height=940),reduced_motion="reduce")
    p.set_default_timeout(40000)
    events=[]
    p.on("request",lambda r:events.append(r.method) if r.url.startswith("http") else None)
    p.context.set_offline(i!=1)
    p.goto(site.as_uri())
    if os.getenv("AXE_JS"):p.evaluate(Path(os.environ["AXE_JS"]).read_text()+"\n;void 0")
    upload(p,archive({"a.ts":"export const first = 1\nexport const second = 2\nexport const third = 3"}))
    ready(p)
    press(p,"Insights");press(p,"Review changes")
    c=p.locator(".cr")
    verdict=["Reviewed","Needs investigation","Accepted with reason"][i%3]
    checks=[]
    for tag,hits in [("A","1,0"),("B","0,1"),("C","1,1")]:
        menu=c.locator("summary",has_text="Optional evidence")
        menu.click()
        attachment(p,"LCOV tracefile",tag+".info","TN:"+marker+"\nSF:a.ts\nDA:1,0\nDA:2,"+hits[0]+"\nDA:3,"+hits[2]+"\nend_of_record")
        menu.click()
        press(c,"Inspect candidate")
        c.get_by_role("button",name=re.compile("^Tests ·")).click()
        card=c.locator(".cr-card",has_text="Measured line hits")
        status=card.locator("summary",has_text="Decision")
        card.locator("summary",has_text="Reported lines").click()
        expect(card).to_contain_text("L2 · "+hits[0]+" hits")
        if tag=='A':
            status.click()
            card.get_by_label("Private reason").fill(marker)
            press(card,verdict)
            expect(status).to_contain_text(verdict)
        observed=status.inner_text()
        counters=c.locator('.cr-total').inner_text()
        menu=c.locator("summary",has_text="Export review")
        if not menu.evaluate('s=>s.parentElement.open'):menu.click()
        press(c,"Preview review")
        preview=c.get_by_label("Review preview").inner_text()
        raw=fetch(p,"Review JSON");md=fetch(p,"Markdown").decode()
        pdf=p.pdf(format="A4",print_background=True)
        printed=" ".join(" ".join(page.extract_text() for page in PdfReader(io.BytesIO(pdf)).pages).split())
        for text in [preview,md,printed,raw.decode()]:
            assert not any(m in text for m in (marker,'a.ts','SF:','export const','shop.zip'))
        actual=[observed,preview,json.loads(raw)["items"][0]['status'],md,printed]
        expected=verdict if tag=="A" else "Stale"
        states=[next((s for s in ['Reviewed','Accepted with reason','Needs investigation','Stale','Open'] if s in v),'missing') for v in actual]
        ok=states==[expected]*5 and (("1 reviewed" if tag=='A' else "0 reviewed") in counters)
        checks.append(dict(tag=tag,expected=expected,counters=counters,statuses=states,ok=ok))
        if tag=="B" and os.getenv("AXE_JS"):axe(p,edition+" coverage verdict")
        if out:
            d=out/edition/str(i+1);d.mkdir(parents=True,exist_ok=True)
            for ext,buf in [('pdf',pdf),('json',raw),('md',md.encode())]:(d/(tag+'.'+ext)).write_bytes(buf)
            if tag=='B':
                status.scroll_into_view_if_needed()
                p.screenshot(path=d/"review.png")
        menu.click()
    p.context.close()
    print(json.dumps(dict(build=edition,run=i+1,offline=i!=1,checks=checks,traffic=events)),flush=True)
    return not events and all(r["ok"] for r in checks)
def main():
    a=argparse.ArgumentParser()
    a.add_argument('--archives',type=Path);a.add_argument('--repeat',type=int,default=1)
    a.add_argument('--out',type=Path)
    a.add_argument('--assert-fixed',action='store_true')
    args=a.parse_args();results=[]
    with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
        for edition,root,doc in [('Private','private-dist','index.html'),('Standard','dist','import/index.html')]:
            path=ROOT/root/doc
            if args.archives:
                with zipfile.ZipFile(next(args.archives.glob('*_'+edition+'.zip'))) as z:z.extractall(tmp)
                path=Path(tmp)/('RepoGraph-'+edition)/doc
            for i in range(args.repeat): results.append(test(b,path,edition,i,args.out))
        b.close()
    if not all(results):raise SystemExit("FAIL coverage decision remains current")
    print('PASS stale decisions and redacted review surfaces')
if __name__=='__main__':main()
