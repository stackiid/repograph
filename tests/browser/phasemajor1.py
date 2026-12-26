"""Interaction and completeness checks for dense canvas-backed projects."""
import functools, os, threading
from phase01 import ROOT, ThreadingHTTPServer, sync_playwright, upload, expect, axe
from phaseui01 import button
from phaseui03 import Site
from phaseui07 import camera
from scale_map import large_sample


def settings(p, phone=False):
    gear=button(p,"Open project settings")
    expect(gear).to_be_in_viewport(ratio=.95)
    health=p.locator("#sidebar-health").bounding_box()
    box=gear.bounding_box()
    if phone:
        assert box["width"]>=42 and box["height"]>=42,box
        gear.tap()
    else:
        assert box["y"]>=health["y"]+health["height"]-1
        gear.focus()
        p.keyboard.press("Enter")
    dialog=p.get_by_role("dialog",name="Settings, safety limits, and local privacy controls")
    expect(dialog).to_be_visible()
    fields=dialog.locator('input,textarea,[role="combobox"]').count()
    assert fields>=10,fields
    expect(dialog.locator('#max-files-limit')).to_have_value('2500')
    if phone:
        assert dialog.evaluate("d=>d.scrollWidth<=d.clientWidth+1")
    else:
        axe(p,"settings from activity rail")
    button(p,"Close settings modal").click()
    expect(dialog).to_have_count(0)
    if not phone:expect(gear).to_be_focused()
    print("PASS settings",fields,"controls","touch" if phone else "keyboard",flush=True)


def dense(p,url):
    p.goto(url)
    upload(p,large_sample(1500))
    layer=p.locator('canvas.map-layer[data-ready=true]')
    expect(layer).to_have_attribute("data-count","1500",timeout=60000)
    expect(layer).to_have_attribute("data-routes","5040")
    expect(p.locator('.graph-countdown')).to_have_count(0,timeout=30000)
    expect(layer).to_have_attribute("data-view","overview")
    assert p.locator("*").count()<4000
    assert layer.evaluate("""c=>{
      const {width:w,height:h}=c;
      const pixels=c.getContext('2d').getImageData(0,0,w,h).data;
      let n=0,min=w,max=0,low=h,high=0;
      for(let i=3;i<pixels.length;i+=4)if(pixels[i]>20){
        const x=(i>>2)%w,y=Math.floor((i>>2)/w)
        min=Math.min(x,min);max=Math.max(x,max);low=Math.min(y,low);high=Math.max(y,high);n++
      }
      return n>5000&&min>0&&max<w-1&&low>0&&high<h-1;
    }""")
    axe(p,"full 1500 file overview")
    settings(p)
    p.emulate_media(reduced_motion="no-preference")
    pane=layer.bounding_box()
    x,y,z=camera(p)
    # Interior of an occupied cell in the dense 42-column layout.
    p.mouse.click(pane["x"]+x+(20*486+118)*z,pane["y"]+y+(17*228+27)*z)
    p.mouse.move(1,1)
    expect(layer).to_have_attribute("data-view","detail")
    expect(p.locator(".editor-inspector")).to_be_visible()
    expect(p.locator(".react-flow__node-fileNode").first).to_be_attached()
    assert 0<p.locator(".react-flow__node-fileNode").count()<150
    p.wait_for_function("""()=> {
        const panel=document.querySelector('.map-layer').getBoundingClientRect()
        const file=document.querySelector('.react-flow__node-fileNode:has([data-hint*=" · SEL"])')
        const zoom=new DOMMatrix(getComputedStyle(document.querySelector('.react-flow__viewport')).transform).a;
        return zoom>.86 && (file&&Math.abs(file.getBoundingClientRect().x+118*zoom-panel.x-panel.width/2)<10)
    }""")
    p.emulate_media(reduced_motion="reduce")
    before=camera(p)
    button(p,"Pan graph").click()
    button(p,"Pan right").click()
    assert camera(p)[0]<before[0]
    p.keyboard.press('Escape')
    button(p,"Fit view").click()
    expect(layer).to_have_attribute("data-view","overview")
    button(p,"Table View").click()
    expect(p.locator("table tbody tr")).to_have_count(100)
    first=p.locator('table tbody tr').first.get_attribute('data-file')
    button(p,"Next files").click()
    expect(p.locator('table tbody tr').first).not_to_have_attribute("data-file",first)
    button(p,"Previous files").click()
    expect(p.locator('table tbody tr').first).to_have_attribute("data-file",first)
    button(p,"Graph Canvas").click()
    expect(layer).to_have_attribute("data-routes","5040")
    field=p.get_by_role("searchbox").first
    field.fill('shell-0000.ts')
    expect(p.locator(".react-flow__node-fileNode")).to_have_count(1,timeout=20000)
    field.fill("")
    expect(layer).to_have_attribute('data-routes','5040',timeout=20000)
    print("PASS 1500 files, 5040 links, bounded DOM, select, pan, Fit, table paging, filter and restore",flush=True)


if __name__=="__main__":
    with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Site,directory=ROOT/"dist")) as server,sync_playwright() as pw:
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url=f'http://127.0.0.1:{server.server_port}/import/'
        b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
        errors=[]
        for phone in (False,True):
            p=b.new_page(viewport=dict(width=320 if phone else 1440,height=840),has_touch=phone,reduced_motion="reduce",color_scheme="dark" if phone else "light")
            p.set_default_timeout(30000)
            p.on("pageerror",lambda e:errors.append(str(e)))
            p.on("crash",lambda *_:errors.append("page crashed"))
            if phone:
                p.goto(url)
                button(p,"Try isolated demo").tap()
                button(p,"Open file tree drawer").tap()
                settings(p,True)
            else:
                dense(p,url)
            p.close()
            assert not errors,errors
        b.close()
        server.shutdown()
