from retention import keep_source
"""Validate the actual layout paths, camera, introduction and release controls."""
import functools,os,threading,subprocess
from phase01 import ROOT, ThreadingHTTPServer, sync_playwright, upload, expect, axe
from phaseui01 import button
from phaseui03 import Site
from ui_controls import pick_choice
from map_fixture import sample

# Use native path metrics and actual card boxes, independent of the router.
INSPECT="""() => {
 const cards=[...document.querySelectorAll('.react-flow__node-fileNode')];
 const boxes=cards.map(el=>el.getBoundingClientRect());
 const crosses=[],misses=[];
 const pane=document.querySelector('.react-flow').getBoundingClientRect();
 const paths=document.querySelectorAll('.react-flow__edge-path');
 for(const e of paths){
   const m=e.getScreenCTM(),len=e.getTotalLength()
   for(let i=1;i<len-1;i+=9){
     const pt=e.getPointAtLength(i).matrixTransform(m)
     const hit=boxes.findIndex(r=>pt.x>r.left+0.3&&pt.x<r.right-0.3&&pt.y>r.top+0.3&&pt.y<r.bottom-0.3)
     if(hit>=0){ crosses.push([e.parentNode.dataset.id,cards[hit].dataset.id]);break }
   }
 }
 let checked=0
 boxes.forEach((r,i)=>{
   const x=r.x+r.width/2,y=r.y+r.height/2;
   if(x<pane.left||x>pane.right||y<pane.top||y>pane.bottom)return;
   const hit=document.elementFromPoint(x,y);
   if(hit?.closest('.react-flow__panel'))return;
   checked++;
   if(hit?.closest('.react-flow__node-fileNode')!==cards[i])misses.push(cards[i].dataset.id)
 })
 return [paths.length,checked,crosses,misses]
}"""

def camera(p):
    return p.locator('.react-flow__viewport').first.evaluate("""el=>{
     const m=new DOMMatrix(getComputedStyle(el).transform)
     return [m.e,m.f,m.a]}""")

def check_map(p,url,scan):
    p.goto(url)
    p.evaluate("""()=>{
      const seen=new Map()
      let start
      const observer=new MutationObserver(()=>{
        const clock=document.querySelector('.graph-countdown')
        if(clock){
          start??=performance.now()
          if(!document.querySelector('.surface-graph').inert||clock.querySelector('button'))throw Error('Visible before countdown')
          seen.set(clock.querySelector("strong").textContent,clock.querySelector("p").textContent)
        }else if(start){
          window.openingSamples=[[...seen.keys()].join(''),new Set(seen.values()).size,performance.now()-start]
          observer.disconnect()
        }
      })
      observer.observe(document.body,{childList:true,subtree:true,characterData:true})
    }""")
    upload(p,sample())
    clock=p.locator('.graph-countdown')
    p.wait_for_function("window.openingSamples!==undefined",timeout=30000)
    samples=p.evaluate("window.openingSamples")
    assert samples[0:2]==["54321",5] and 4700<samples[2]<11000,samples
    expect(p.locator(".surface-graph")).to_have_attribute("data-playing","true")
    p.wait_for_function("""()=>{const els=[...document.querySelectorAll('.react-flow__node-fileNode')]
     const n=els.filter(e=>+getComputedStyle(e).opacity>.5).length;return n>0&&n<els.length}""")
    p.keyboard.press("Escape")
    p.emulate_media(reduced_motion="reduce")
    expect(button(p,"Replay file creation")).to_be_disabled()
    p.mouse.move(2,2)
    for mode in ["hierarchical","tree","directory","radial","circular"]:
        if mode!="hierarchical":pick_choice(p.get_by_label("Graph layout algorithm"),mode)
        p.wait_for_timeout(540)
        count,checked,crosses,misses=p.evaluate(INSPECT)
        assert count==61 and checked>0 and not crosses and not misses,(mode,count,checked,crosses[:4],misses[:4])
        print("PASS",mode,count,"routed paths,",checked,"visible centers",flush=True)
    if scan: axe(p,"routed file graph")
    trigger=button(p,"Pan graph")
    trigger.click()
    expect(trigger).to_have_attribute("aria-expanded","true")
    if scan:axe(p,"pan buttons")
    for name,index,sign in [('up',1,1),('right',0,-1),('down',1,-1),('left',0,1)]:
        a=camera(p)
        button(p,"Pan "+name).click()
        p.wait_for_timeout(100)
        b=camera(p)
        assert (b[index]-a[index])*sign>20 and a[2]==b[2],(a,b)
    a=camera(p)
    p.keyboard.press("ArrowUp")
    p.wait_for_timeout(100)
    assert camera(p)[1]>a[1]
    p.keyboard.press("Escape")
    expect(trigger).to_be_focused()
    expect(button(p,'Pan left')).to_have_count(0)
    button(p,'Save').click()
    keep_source(p)
    expect(button(p,"Saved")).to_be_visible(timeout=20000)
    p.reload()
    button(p,'Open').click()
    expect(clock).to_be_visible(timeout=18000)
    expect(clock).to_have_attribute("data-static","true")
    if scan:axe(p,"static countdown")
    expect(clock).to_have_count(0,timeout=12000)
    expect(p.locator('.surface-graph[data-playing]')).to_have_count(0)
    expect(p.locator('.rg-signal')).to_have_count(0)
    print('PASS 5-4-3-2-1, automatic wand, four directions, keyboard, saved reopen reduced',samples,flush=True)

def touch(b,url,scan):
    p=b.new_page(has_touch=True,viewport=dict(width=320,height=720),reduced_motion="reduce",color_scheme="dark")
    p.set_default_timeout(20000)
    p.goto(url)
    button(p,"Try isolated demo").tap()
    button(p,"Pan graph").tap()
    for name in ['right','left','up','down']:
        control=button(p,'Pan '+name)
        expect(control).to_be_in_viewport(ratio=1)
        box=control.bounding_box()
        assert box['width']>=43 and box['height']>=43,box
    a=camera(p)
    button(p,"Pan right").tap()
    p.wait_for_timeout(100)
    assert camera(p)[0]<a[0]
    if scan:axe(p,"phone arrow navigation")
    p.set_viewport_size(dict(width=568,height=320))
    expect(button(p,"Pan up")).to_be_in_viewport(ratio=1)
    button(p,"Pan up").tap()
    button(p,"Pan graph").tap()
    expect(button(p,"Pan right")).to_have_count(0)
    p.close()
    print("PASS portrait and landscape touch pan",flush=True)

def choices(b,url,scan):
    p=b.new_page(viewport=dict(width=390,height=844))
    p.set_default_timeout(18000)
    calls=[]
    p.on("request",lambda r:calls.append(r.url) if r.url.startswith('http') else None)
    p.goto(url)
    assert calls==[url]
    expect(p.locator('.consent-panel')).to_have_count(0)
    # Test-only local sink. Neither the trigger nor a network receiver ships.
    script=subprocess.check_output(["node_modules/.bin/esbuild","site/consent/choices.ts","--bundle","--global-name=choices"],cwd=ROOT,text=True)
    setup=script+"\nwindow.log=[];choices.connectOptional(e=>window.log.push(e))"
    p.add_script_tag(content=setup)
    expect(button(p,"Reject optional")).to_be_visible()
    if scan:axe(p,"optional analytics choices with in-memory test sink")
    button(p,"Reject optional").press("Enter")
    expect(p.locator(".consent-panel")).to_be_hidden()
    button(p,"Manage choices").press("Enter")
    button(p,"Accept optional").press("Enter")
    p.reload()
    p.add_script_tag(content=setup)
    assert p.evaluate('window.log')==[dict(action="view",page="home")]
    p.evaluate("""()=>{const c=document.querySelector('.hero .cta');c.addEventListener('click',e=>e.preventDefault(),true);c.click()}""")
    assert p.evaluate('window.log.at(-1)')==dict(page="home",action="reveal")
    button(p,"Manage choices").click()
    button(p,"Reject optional").click()
    p.evaluate("document.querySelector('.hero .cta').click()")
    assert len(p.evaluate('window.log'))==2
    p.evaluate("""()=>{localStorage.setItem('repograph_optional_v1',JSON.stringify({choice:'accept',version:1}));localStorage.setItem('repograph_preferences_v1',JSON.stringify({localOnlyMode:true}))}""")
    p.reload()
    p.add_script_tag(content=setup)
    assert p.evaluate("!window.log.length&&!document.cookie")
    expect(button(p,"Manage choices")).to_have_count(0)
    p.evaluate("localStorage.clear()")
    p.context.set_offline(True)
    p.evaluate("window.dispatchEvent(new Event('offline'))")
    expect(p.locator(".consent-panel")).to_be_hidden()
    p.context.set_offline(False)
    p.reload()
    p.evaluate("()=>{Storage.prototype.getItem=()=>{throw new Error('Unavailable')}}")
    p.add_script_tag(content=setup)
    assert p.evaluate("!window.log.length&&!document.cookie")
    assert all(r==url for r in calls),calls
    p.goto(url+"privacy/")
    p.locator('a[href$="#settings"]').click()
    expect(p.get_by_role("dialog",name="Settings, safety limits, and local privacy controls")).to_be_visible(timeout=20000)
    expect(p.locator(".consent-panel")).to_have_count(0)
    p.close()
    print("PASS no live service, simulated consent, withdrawal, strict, missing storage, offline and settings",flush=True)

def main():
    with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Site,directory=ROOT/"dist")) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url=f'http://127.0.0.1:{server.server_port}/'
        for engine in os.environ.get("RG_RELEASE_ENGINES","chromium").split(","):
            scan=engine=="chromium"
            b=getattr(pw,engine).launch(**({"executable_path":os.getenv("CHROMIUM_BIN")} if scan else {}))
            print("Review engine",engine,b.version,flush=True)
            p=b.new_page(viewport=dict(width=1440,height=900))
            p.set_default_timeout(18000)
            errors=[]
            p.on('pageerror',lambda e:errors.append(str(e)))
            check_map(p,url+'import/',scan)
            assert not errors,errors
            p.close()
            touch(b,url+'import/',scan)
            choices(b,url,scan)
            b.close()
        server.shutdown()
if __name__=='__main__':main()
