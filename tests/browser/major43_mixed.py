from retention import keep_source
"""Validate the union of all 120 profiles, file endpoints, scopes and earlier saves."""
from major42_mixed import suite as previous_suite, check as previous_check
from major41_mixed import get_export, ready
from phase01 import ROOT, sync_playwright, expect, upload
from phaseui01 import button
from io import BytesIO
from pathlib import Path
import os, json, zipfile

examples=json.loads((ROOT/"src/test/languages/multiTechnologies.json").read_text(encoding="utf8"))

def suite(mixed=True):
    out=BytesIO()
    with zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED) as z:
        if mixed:
            with zipfile.ZipFile(BytesIO(previous_suite()["buffer"])) as src:
                for n in src.namelist():
                    z.writestr(n,src.read(n))
        for t in examples:
            prefix="suite/"+t["id"]+"/"
            z.writestr(prefix+t["file"],t["source"])
            if t["manifest"]:
                z.writestr(prefix+t["manifest"],t["content"])
    return dict(name="Atlas120.zip",mimeType="application/zip",buffer=out.getvalue())

def check(g,mixed=True):
    assert g["schemaVersion"]=="1.6.0" and g["technologyVersion"]==3
    assert not g["sourceContents"]
    assert len(g["nodes"])==(294 if mixed else 59),len(g["nodes"])
    files={n["path"]:n for n in g["nodes"]}
    assert len(files)==len(g["nodes"])
    findings={}
    for t in examples:
        ident=t["id"]
        scope=ident if t["manifest"] else ""
        for name in (t["file"], t["manifest"]):
            if not name:
                continue
            path=ident+"/"+name
            records=files.pop(path).get("technologies",[])
            assert {(a["id"],a["scope"]) for a in records}=={(ident,scope)},(path,records)
            if name==t["file"]:
                assert any(a["line"]==1 and a["rule"] in {"import","require","alias"} for a in records),path
                assert any(a["line"]==2 and a["rule"] in {"member","base","call","decorator","construct"} for a in records),path
            else:
                assert len(records)==1 and records[0]["rule"] in {"manifest","development"},path
            findings[path]=records
    if mixed:
        findings.update(previous_check({**g,"nodes":list(files.values())}))
    else:
        assert not files and not g["edges"]
    assert len({a["id"] for records in findings.values() for a in records})==(120 if mixed else 30)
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
        upload(p,suite(False))
        ready(p)
        check(json.loads(get_export(p,"Download JSON")),False)
        print("PASS 59 files, all 30 additional profiles",flush=True)
        p.goto(url)
        upload(p,suite(True))
        ready(p)
        data=get_export(p,"Download JSON")
        findings=check(json.loads(data))
        print("PASS 294 files, 70 languages, exact 70 links, 120 technologies",flush=True)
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
        old=os.getenv("RG_MAJOR42_DIST")
        if old:
            p.goto((Path(old)/"import/index.html").resolve().as_uri())
            upload(p,previous_suite())
            ready(p)
            legacy=get_export(p,"Download JSON")
            assert json.loads(legacy)["schemaVersion"]=="1.4.0"
            button(p,"Save").click()
            # Historical builds save immediately, before the retention chooser existed.
            expect(button(p,"Saved")).to_be_visible(timeout=20000)
            p.goto(url)
            p.locator("#pick-saved").click()
            button(p,"Open").first.click()
            ready(p)
            migrated=json.loads(get_export(p,"Download JSON"))
            assert migrated["schemaVersion"]=="1.6.0" and len(migrated["nodes"])==235 and migrated["technologyVersion"]==2
            assert len({a["id"] for n in migrated["nodes"] for a in n.get("technologies",[])})==90
            assert migrated["nodes"]==json.loads(legacy)["nodes"]
            print("PASS real Major-4.2 saved workspace migration",flush=True)
        assert not errors,errors
        b.close()

if __name__=="__main__":
    run()
