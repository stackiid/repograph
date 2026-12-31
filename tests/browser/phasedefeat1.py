"""D1: production local privacy, retention, evidence and controlled CSP challenges."""
import io, json, os, re, zipfile
from pathlib import Path
from phase01 import ROOT, expect, upload, sync_playwright, axe
from phaseui01 import button
from major41_mixed import ready, get_export
from ui_controls import decide

PRIVATE = (ROOT/"private-dist/index.html").as_uri()
MARKER = "SRC_CANDIDATE_9907"

def fixture():
    data = io.BytesIO()
    with zipfile.ZipFile(data, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr("package.json",'{"name":"privatevault"}')
        z.writestr("src/a.ts",'import type {T} from "./b";\nimport "./lib";\n'
           + 'const sample=`-----BEGIN '+'PRIVATE KEY-----\n'+MARKER+'\n-----END '+'PRIVATE KEY-----`;\n'
           + 'import "./missing";\nimport(dynamicPath);\n// https://blocked.invalid/a')
        z.writestr("src/b.ts","export type T = number")
        z.writestr("src/lib.ts","export {}")
    return dict(name="vault.zip", mimeType="application/zip", buffer=data.getvalue())

def screenshot(p,name):
    if os.getenv("RG_PROOF"):
        assert MARKER not in p.content()
        p.screenshot(path=Path(os.environ["RG_PROOF"])/(name+".png"),animations="disabled")

def records(p):
    return p.evaluate("""()=>new Promise((ok,fail)=>{
      const q=indexedDB.open('repograph_local_db');
      q.onsuccess=()=>{const db=q.result; const req=db.transaction("workspaces").objectStore("workspaces").getAll()
        req.onsuccess=()=>{ok(req.result.map(r=>[r.includesSourceText,Object.keys(r.graph.sourceContents).length,
          JSON.stringify(r).includes('SRC_CANDIDATE_9907')]));db.close()};req.onerror=fail}
      q.onerror=fail
    })""")

def evidence(p,standard):
    p.locator(".react-flow__edge").first.focus()
    p.keyboard.press("Enter")
    inspector=p.get_by_label("Relationship evidence inspector")
    inspector.get_by_text("Why this link?",exact=True).first.click()
    expect(inspector).to_contain_text("Strongest evidence")
    p.locator(".rg-why-strip button").click()
    panel=p.get_by_role("dialog",name="Explore graph")
    expect(panel).to_contain_text("Analysis coverage")
    expect(panel).to_contain_text("./missing")
    if standard:
        axe(p,"Link explanation with source")
        screenshot(p,"explanation")
    panel.get_by_role("button",name=re.compile("Read line [12]")).first.click()
    expect(p.get_by_role("dialog")).to_contain_text("const sample")
    if standard:screenshot(p,"protected-source")
    assert MARKER not in p.content()
    p.keyboard.press("Escape")
    p.get_by_role("tab",name="Code").click()
    region=p.get_by_role("region",name="Project search")
    search=region.get_by_role("searchbox")
    search.fill("const sample")
    expect(region.get_by_role("button").filter(has_text="a.ts").first).to_be_visible()
    assert MARKER not in region.inner_text()
    search.fill("")
    p.get_by_role("tab",name="Files").click()
    button(p,"Table View").click()
    p.get_by_text(re.compile("Individual relationships")).click()
    p.get_by_role("button").filter(has_text="src/a.ts to src/lib.ts").click()
    p.locator(".rg-why-strip button").click()
    expect(panel).to_contain_text("src/lib.ts")
    panel.get_by_role("checkbox",name="Value links only").check()
    p.keyboard.press("Escape")
    expect(p.get_by_text(re.compile("Individual relationships"))).to_contain_text("(1)")
    assert MARKER not in p.content()

def exports(p,standard):
    raw=get_export(p,"Download JSON")
    graph=json.loads(raw)
    assert MARKER.encode() not in raw and not graph["sourceContents"]
    assert graph["summary"]["parseErrorCount"]==0 and graph["secretFindings"]
    assert {e["evidence"][0]["role"] for e in graph["edges"]}=={"type","value"}
    button(p,"Export").click()
    p.evaluate("""()=>{window.copied='';Object.defineProperty(navigator,'clipboard',
       {configurable:true,value:{writeText:async text=>{window.copied=text}}})}""")
    button(p,"Copy").click()
    p.wait_for_function("window.copied.length>0")
    assert MARKER not in p.evaluate("window.copied")
    p.get_by_text("Redacted report",exact=True).click()
    preview=p.get_by_label("Redacted JSON preview").inner_text()
    if standard:
        axe(p,"Redacted totals")
        p.get_by_label("Redacted JSON preview").scroll_into_view_if_needed()
        screenshot(p,"redacted-report")
    with p.expect_download() as event:
        button(p,"Download redacted report").click()
    assert event.value.suggested_filename=="analysis-totals.json"
    assert event.value.path().read_text()==preview
    report=json.loads(preview)
    assert set(report)=={"version","totals"} and report["totals"]["files"]==4
    assert all(type(n)==int for n in report["totals"].values())
    assert all(s not in preview for s in ["vault","src/",MARKER,".ts","sample"])
    p.get_by_role("checkbox",name=re.compile("Include connections with aliases")).check()
    labels=json.loads(p.get_by_label("Redacted JSON preview").inner_text())["routes"]
    assert len(labels)==2 and all(re.fullmatch("F[1-4]",k) for r in labels for k in r)
    opt=p.get_by_role("checkbox",name=re.compile("Include source in the next"))
    opt.check()
    p.keyboard.press("Escape")
    assert MARKER.encode() not in get_export(p,"Download JSON")
    button(p,"Export").click()
    opt.check()
    explicit=get_export(p,"Download JSON")
    assert MARKER in json.loads(explicit)["sourceContents"]["src/a.ts"]
    assert MARKER.encode() not in get_export(p,"Download JSON")
    return explicit

def forget(p):
    button(p,"Open project settings").click()
    button(p,"Close and forget this session").click()
    decide(p,True,"Close and forget this session")
    expect(p.locator("#pick-zip")).to_be_visible()
    assert "vault" not in p.url and MARKER not in p.content()

def retention(p,standard):
    assert not records(p)
    assert p.evaluate("!JSON.stringify([localStorage,sessionStorage]).includes('vault')")
    button(p,"Save").click()
    expect(button(p,"Save map only")).to_be_focused()
    if standard:
        axe(p,"Explicit map save")
        screenshot(p,"save-choice")
    button(p,"Save map only").press("Enter")
    expect(button(p,"Saved")).to_be_visible()
    assert records(p)==[[False,0,False]]
    button(p,"Save").click()
    button(p,"Save map with source").click()
    decide(p,True,"Replace this local project")
    expect(button(p,"Saved")).to_be_visible()
    assert records(p)==[[True,4,True]]
    button(p,"Save").click()
    expect(p.get_by_role("dialog")).to_contain_text("remove that saved text")
    button(p,"Save map only").click()
    decide(p,False,"Replace this local project")
    assert records(p)==[[True,4,True]]
    forget(p)
    assert records(p)==[[True,4,True]]
    p.locator("#pick-saved").click()
    button(p,"Open").first.click()
    ready(p)
    assert MARKER not in p.content()
    button(p,"Save").click()
    button(p,"Save map only").click()
    decide(p,True,"Replace this local project")
    expect(button(p,"Saved")).to_be_visible()
    assert records(p)==[[False,0,False]]
    forget(p)
    p.locator("#pick-saved").click()
    button(p,"Open").first.click()
    ready(p)
    p.locator(".react-flow__edge").first.focus()
    p.keyboard.press("Enter")
    p.locator(".rg-why-strip button").click()
    expect(p.get_by_role("dialog")).to_contain_text("Source is absent")
    p.keyboard.press("Escape")
    forget(p)
    p.evaluate("""async()=>{
      localStorage.setItem('other-app','preserve')
      await new Promise((ok,fail)=>{
       const q=indexedDB.open("other-database",1)
       q.onupgradeneeded=()=>q.result.createObjectStore("outside").put(91,"key")
       q.onsuccess=()=>{q.result.close();ok()};q.onerror=fail
      })
    }""")
    button(p,"Limits and privacy").click()
    button(p,"Clear Local Data").click()
    decide(p,True,"Clear local data")
    expect(p.get_by_text("Cleared!",exact=True)).to_be_visible()
    assert not records(p)
    assert p.evaluate("""async()=>localStorage.getItem("other-app")==="preserve" &&
      await new Promise((ok,fail)=>{
       const q=indexedDB.open("other-database")
       q.onsuccess=()=>{const r=q.result.transaction("outside").objectStore("outside").get("key")
         r.onsuccess=()=>ok(r.result===91);r.onerror=fail};q.onerror=fail
      })""")
    print("PASS unrelated IndexedDB and preferences preserved")

def run(browser, mode):
    standard=mode=="standard"
    p=browser.new_page(viewport={"width":1440,"height":940},reduced_motion="reduce",has_touch=mode=="after",
                       color_scheme="light" if standard else "dark")
    def log(s):print(mode,s,flush=True)
    p.set_default_timeout(13000)
    requests=[]; rejected=[]; errors=[]; workers=[]
    p.context.on("request",lambda r: requests.append(r.resource_type) if not r.url.startswith(("data:","blob:","file:")) else None)
    p.on("pageerror",lambda e:errors.append(type(e).__name__))
    p.on("worker",lambda w:workers.append(True))
    p.on("websocket",lambda ws:requests.append("websocket"))
    p.context.route(re.compile("^https?:"),lambda r:(rejected.append(True),r.abort()))
    p.add_init_script("""()=>{
      window.watch={violations:[],messages:0,leaks:0};
      addEventListener('securitypolicyviolation',e=>watch.violations.push(e.effectiveDirective));
      window.Worker=new Proxy(Worker,{construct(ctor,args){
        const w=Reflect.construct(ctor,args); w.addEventListener('message',e=>{
          watch.messages++;if(JSON.stringify(e.data).includes('SRC_CANDIDATE_9907'))watch.leaks++});return w}});
    }""".replace("()=>{","(()=>{",1)+")()")
    p.context.set_offline(mode=="disk")
    p.goto((ROOT/"dist/import/index.html").as_uri() if standard else PRIVATE+"#github")
    expect(p.locator("#pick-github")).to_have_count(1 if standard else 0)
    expect(p.locator("#github-repo-url")).to_have_count(0)
    expect(p.locator("#pick-zip")).to_be_visible()
    if mode!="online":p.context.set_offline(True)
    if not standard:
        expect(p.locator("#pick-github, a[href^=http], form[action^=http]")).to_have_count(0)
        button(p,"Open command palette").click()
        p.get_by_role("dialog").get_by_role("textbox").first.fill("/github")
        expect(p.get_by_role("dialog")).not_to_contain_text("Analyze Public Repo")
        p.keyboard.press("Escape")
    button(p,"Limits and privacy").click()
    expect(p.get_by_label("Session privacy")).to_contain_text("Standard build" if standard else "Private build")
    button(p,"Close settings modal").click()
    upload(p,fixture())
    ready(p)
    log("ZIP ready")
    if mode=="after":
        p.set_viewport_size(dict(width=360,height=790))
        button(p,"Table View").tap()
        p.locator(".matrix-modes button").last.tap()
        p.locator(".matrix-link").first.tap()
        p.locator(".rg-why-strip button").tap()
        panel=p.get_by_role("dialog",name="Explore graph")
        expect(panel).to_contain_text("Strongest evidence")
        assert panel.evaluate("d=>d.scrollWidth<=d.clientWidth+1")
        screenshot(p,"phone-evidence")
        button(p,"Close").tap()
        button(p,"Save").tap()
        expect(button(p,"Save map with source")).to_be_enabled()
        screenshot(p,"phone-retention")
        button(p,"Cancel").tap()
        assert not records(p)
        assert MARKER.encode() not in get_export(p,"Download JSON")
        p.set_viewport_size(dict(width=1440,height=940))
        forget(p)
        state=p.evaluate("watch")
        assert workers and state["messages"] and not any([state["leaks"],requests,rejected,errors,state["violations"]])
        log("PASS private offline after load, narrow touch evidence and save cancel")
        p.context.close()
        return dict(mode=mode,externalRequests=len(requests),blockedAttempts=len(rejected),workers=len(workers),**state)
    evidence(p,standard)
    log("Evidence, source, type filter")
    snapshot=exports(p,standard)
    log("Reports and opt-in")
    if mode!="online":retention(p,standard)
    else:
        forget(p)
        p.locator("#pick-snapshot").click()
        upload(p,dict(name="map.json",mimeType="application/json",buffer=snapshot),".json")
        ready(p)
        assert MARKER.encode() not in get_export(p,"Download JSON")
        button(p,"Export").click()
        p.get_by_role("checkbox",name=re.compile("Include source in the next")).check()
        assert MARKER.encode() in get_export(p,"Download JSON")
    state=p.evaluate("watch")
    assert workers and state["messages"] and not any([state["leaks"],requests,rejected,errors,state["violations"]]),(state,requests,rejected,errors)
    log("PASS no external traffic or marker in worker replies")
    p.context.close()
    return dict(mode=mode,externalRequests=len(requests),blockedAttempts=len(rejected),workers=len(workers),**state)

def probes(browser):
    p=browser.new_page()
    p.context.set_offline(True)
    p.context.route(re.compile("^https?:"),lambda r:r.abort())
    p.goto(PRIVATE)
    expect(p.locator("#pick-zip")).to_be_visible()
    p.evaluate("""()=>{
        window.probes=[];addEventListener('securitypolicyviolation',e=>probes.push(e.effectiveDirective));
        const url="https://blocked.invalid/";new Image().src=url;
        new FontFace('probe','url('+url+')').load().catch(()=>{});
        let f=document.createElement("iframe");f.src=url;document.body.appendChild(f);
        window.crossOriginWorker="pending";
        try{new Worker(url,{type:"module"}).onerror=()=>window.crossOriginWorker="blocked"}
        catch(e){window.crossOriginWorker=e.name}
        let form=document.createElement("form");form.action=url;document.body.appendChild(form);form.submit();
        try{new WebSocket("wss://blocked.invalid/")}catch{}
        navigator.sendBeacon(url,"test");fetch(url).catch(()=>{});
    }""")
    p.wait_for_timeout(450)
    events=p.evaluate("probes")
    assert p.url==PRIVATE and set(events)>={"img-src","font-src","frame-src","form-action"} and events.count("connect-src")>=3,events
    reason=p.evaluate("crossOriginWorker")
    assert reason in ["blocked","SecurityError"] or "worker-src" in events
    p.context.close()
    return dict(directives=events,crossOriginWorker=reason)

if __name__=="__main__":
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
        output=dict(browser=browser.version,local=[run(browser,k) for k in ("disk","online","standard","after")],separateOfflineProbes=probes(browser))
        print("PASS",json.dumps(output))
        if os.getenv("RG_TRAFFIC"):Path(os.environ["RG_TRAFFIC"]).write_text(json.dumps(output,indent=2))
        browser.close()
