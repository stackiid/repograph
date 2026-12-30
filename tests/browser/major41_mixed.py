from retention import keep_source
"""Verify endpoints, package identities and saved data through production browser imports."""
from phasemajor41 import suite, examples
from phasemajor2 import samples
from phase01 import ROOT, sync_playwright, expect, upload
from phaseui01 import button
import os, json
from pathlib import Path

def ready(p):
    expect(p.locator(".ui-workbar")).to_be_visible(timeout=60000)
    expect(p.locator(".graph-countdown")).to_have_count(0,timeout=30000)

def get_export(p,label):
    if not button(p,label).is_visible():
        button(p,"Export").click()
    with p.expect_download() as info:
        button(p,label).click()
    data=info.value.path().read_bytes()
    if button(p,label).is_visible():
        p.keyboard.press("Escape")
        expect(button(p,label)).to_have_count(0)
    return data

def check(g):
    assert g["schemaVersion"]=="1.6.0" and g["technologyVersion"]==3
    assert not g["sourceContents"]
    files={n["path"]:n for n in g["nodes"]}
    assert len(files)==184,len(files)
    links={(e["source"],e["target"]) for e in g["edges"]}
    wanted={(x[0]+"/"+x[1],x[0]+"/"+x[3]) for x in samples}
    assert links==wanted and len(g["edges"])==70,(links-wanted,wanted-links)
    for name,entry,_,lib,*rest in samples:
        for f in (entry,lib):
            assert files[name+"/"+f]["language"]==name,(name,f)
    ids={t["id"] for t in examples}
    findings={s:n["technologies"] for s,n in files.items() if n.get("technologies")}
    assert len(findings)==43,list(findings)
    assert {t["id"] for t in findings["service/requirements.txt"]}==ids
    for i,t in enumerate(examples):
        fs=findings["service/ex_"+t["id"]+".py"]
        assert {(a["id"],a["scope"]) for a in fs}=={(t["id"],"service")}
        assert fs[0]["line"]==1 and fs[0]["rule"]=="import" and any(a["rule"] in {"base","call","member","decorator"} for a in fs)
        assert any(d["line"]==i+1 and d["id"]==t["id"] for d in findings["service/requirements.txt"])
    for f in ("tools/data.py","tools/pyproject.toml"):
        assert {(a["id"],a["scope"]) for a in findings[f]}=={("pandas","tools")}
    return findings

def run():
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN"))
        p=b.new_page()
        errors=[]
        p.on("pageerror",lambda e:errors.append(str(e)))
        p.on("request",lambda r:errors.append(r.url) if r.url.startswith("http") else None)
        p.set_default_timeout(12000)
        url=(ROOT/"dist/import/index.html").as_uri()
        p.goto(url)
        upload(p,suite(True))
        ready(p)
        data=get_export(p,"Download JSON")
        findings=check(json.loads(data))
        print("PASS 184 files, 70 languages, exact 70 links, 40 Python profiles, 2 scopes",flush=True)
        bundle=get_export(p,"Download .repograph")
        button(p,"Save").click()
        keep_source(p)
        expect(button(p,"Saved")).to_be_visible(timeout=20000)
        p.goto(url)
        p.locator("#pick-saved").click()
        button(p,'Open').first.click()
        ready(p)
        assert check(json.loads(get_export(p,"Download JSON")))==findings
        print("PASS save and reopen",flush=True)
        for suffix,content in [(".json",data),(".repograph",bundle)]:
            p.goto(url)
            p.locator("#pick-snapshot").click()
            upload(p,dict(name="Mixed"+suffix,mimeType="application/octet-stream",buffer=content),suffix)
            ready(p)
            assert check(json.loads(get_export(p,"Download JSON")))==findings
            print("PASS source-free round trip",suffix,flush=True)
        old=os.getenv("RG_MAJOR3_DIST")
        if old:
            p.goto((Path(old)/"import/index.html").resolve().as_uri())
            upload(p,suite())
            ready(p)
            legacy=get_export(p,"Download JSON")
            assert json.loads(legacy)["schemaVersion"]=="1.2.0"
            button(p,"Save").click()
            # Historical builds save immediately, before the retention chooser existed.
            expect(button(p,"Saved")).to_be_visible(timeout=20000)
            p.goto(url)
            p.locator("#pick-saved").click()
            button(p,"Open").first.click()
            ready(p)
            migrated=json.loads(get_export(p,"Download JSON"))
            assert migrated["schemaVersion"]=="1.6.0" and len(migrated["nodes"])==43 and "technologyVersion" not in migrated
            assert all("technologies" not in n for n in migrated["nodes"])
            print("PASS real Major-3 saved workspace migration",flush=True)
        assert not errors,errors
        b.close()

if __name__=="__main__":
    run()
