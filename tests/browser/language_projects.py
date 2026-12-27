"""Optional browser checks for every standalone language ZIP and the combined project."""
from pathlib import Path
import sys,os, time

from phasemajor2 import *
from png_consumer import inspect_png

def save(p,name):
 if os.getenv('RG_CAPTURE_DIR'):p.screenshot(path=Path(os.environ['RG_CAPTURE_DIR'])/(name+'.png'))
def export(p):
 button(p,"Export").click()
 with p.expect_download() as d:
  p.get_by_role('dialog').get_by_role('button').filter(has_text="Download JSON").click()
 g=json.loads(Path(d.value.path()).read_text())
 assert not g['sourceContents']
 assert not [d for d in g['diagnostics'] if d['stage']=='worker']
 return g
def case(b,url,s,idx):
 lang,entry,code,lib,source,sym,*other=s
 p=b.new_page(viewport=dict(width=1360,height=800),color_scheme='dark' if idx%2 else 'light',reduced_motion='reduce')
 p.set_default_timeout(30000)
 errs=[];workers=[]
 p.on('worker',lambda w:workers.append(w))
 p.on('pageerror',lambda e:errs.append(str(e)))
 p.goto(url)
 stream=BytesIO()
 with zipfile.ZipFile(stream,'w',zipfile.ZIP_DEFLATED) as z:
  for k,v in {entry:code,lib:source,**(other[0] if other else {})}.items():z.writestr(k,v)
 upload(p,dict(name=lang+'.zip',mimeType='application/zip',buffer=stream.getvalue()))
 expect(p.locator('.ui-workbar')).to_be_visible()
 expect(p.locator('.graph-countdown')).to_have_count(0,timeout=30000)
 expect(p.locator('.map-tags .language-icon')).to_have_count(2)
 if lang in ('csharp','python','zig','gdscript','typescript','sql'):save(p,lang)
 g=export(p)
 assert len(g['edges'])==1 and g['edges'][0]['source']==entry and g['edges'][0]['target']==lib
 assert len([n for n in g['nodes'] if n['language']==lang and n['analysisStatus']=='analyzed'])==2
 assert sym in [s['name'] for n in g['nodes'] for s in n['symbols']]
 assert not errs and workers
 p.close()
 print("PASS",idx+1,lang,entry,lib,flush=True)
def mixed(b,url):
 p=b.new_page(viewport=dict(width=1460,height=860),reduced_motion='reduce',color_scheme='dark')
 p.set_default_timeout(25000)
 p.goto(url)
 p.get_by_text("Supported languages and analysis limits",exact=True).click()
 p.locator(".format-guide").evaluate("el=>el.scrollIntoView({block:'start'})")
 save(p,'catalog')
 upload(p,payload())
 expect(p.locator('.ui-workbar')).to_be_visible()
 expect(p.locator('.graph-countdown')).to_have_count(0,timeout=30000)
 p.get_by_text("File types and connections",exact=False).first.click()
 save(p,'mixed')
 p.get_by_role('searchbox').first.fill('lang:rust')
 expect(p.locator('.react-flow__node-fileNode')).to_have_count(2)
 button(p,'Table View').click()
 button(p,'Inspect rust/tool.rs').click()
 button(p,'Source Preview').click()
 expect(p.locator('[role=dialog] .language-icon')).to_have_count(1)
 expect(p.get_by_role('dialog')).to_contain_text('pub fn run()')
 save(p,'source')
 p.keyboard.press('Escape')
 p.get_by_role('searchbox').first.fill('')
 expect(p.locator('table .language-icon')).to_have_count(120)
 button(p,'Insights').click()
 expect(p.locator('.review-overview .lang-row')).to_have_count(60)
 p.locator('.review-overview .language-mix').evaluate("el=>el.scrollIntoView({block:'start'})")
 save(p,'mixinsights')
 axe(p,"insights in dark theme")
 p.keyboard.press('Escape')
 graph=export(p)
 assert {(e['source'],e['target']) for e in graph['edges']}=={(s[0]+'/'+s[1],s[0]+'/'+s[3]) for s in samples}
 button(p,'Export PNG').click()
 expect(button(p,'Download PNG')).to_be_enabled()
 svg=p.get_by_role('dialog').get_by_role("img").evaluate('async img=>(await fetch(img.src)).text()')
 with p.expect_download(timeout=90000) as d:button(p,'Download PNG').click()
 inspect_png(Path(d.value.path()).read_bytes(),d.value.suggested_filename,svg,8192)
 p.close()
 p=b.new_page(viewport=dict(width=1440,height=870),reduced_motion='reduce')
 p.set_default_timeout(30000)
 p.goto(url)
 upload(p,dict(name='mixed.repograph.json',mimeType='application/json',buffer=json.dumps(graph).encode()),'.json')
 expect(p.locator('.ui-workbar')).to_be_visible()
 expect(p.locator('.graph-countdown')).to_have_count(0,timeout=30000)
 button(p,'Table View').click()
 expect(p.locator('table .language-icon')).to_have_count(120)
 print('PASS mixed device icons, search, inspector, source, insights, exact edges, metadata JSON, 8K PNG and restored map',flush=True)
with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Site,directory=ROOT/"dist")) as server,sync_playwright() as pw:
 threading.Thread(target=server.serve_forever,daemon=True).start()
 url=f"http://127.0.0.1:{server.server_port}/import/"
 b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
 if sys.argv[1:]==['mixed']:mixed(b,url)
 else:
  for i,s in enumerate(samples):
   if (int(sys.argv[1]) if len(sys.argv)>1 else 0)<=i<(int(sys.argv[2]) if len(sys.argv)>2 else len(samples)):case(b,url,s,i)
 b.close()
 server.shutdown()

