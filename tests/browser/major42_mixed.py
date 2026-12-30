from retention import keep_source
"""Full cross-ecosystem acceptance, legacy upgrade and source-free round trips."""
from phasemajor41 import suite as python_suite, examples as python_examples
from major41_mixed import check as python_check, get_export, ready
from phase01 import ROOT, sync_playwright, expect, upload
from phaseui01 import button
from io import BytesIO
from pathlib import Path
import os, json, zipfile

examples=json.loads((ROOT/"src/test/languages/javascriptTechnologies.json").read_text(encoding="utf8"))

def suite(mixed=True):
    out=BytesIO()
    with zipfile.ZipFile(out,"w",zipfile.ZIP_DEFLATED) as z:
        if mixed:
            with zipfile.ZipFile(BytesIO(python_suite(True)["buffer"])) as src:
                for n in src.namelist():
                    z.writestr(n,src.read(n))
        prefix="suite/web/" if mixed else "suite/"
        z.writestr(prefix+"package.json",json.dumps({"dependencies":{
            t["dependency"]:"^1.0.0" for t in examples}},indent=2))
        for t in examples:
            z.writestr(prefix+t["file"],t["source"])
    return dict(name="Atlas.zip",mimeType="application/zip",buffer=out.getvalue())

def check(g,mixed=True):
    assert g["schemaVersion"]=="1.7.0" and g["technologyVersion"]==3
    assert not g["sourceContents"]
    assert len(g["nodes"])==(235 if mixed else 51)
    scope="web" if mixed else ""
    prefix=scope+"/" if scope else ""
    if mixed:
        findings=python_check({**g,"nodes":[n for n in g["nodes"] if not n["path"].startswith(prefix)]})
    else:
        assert not g["edges"]
        findings={}
    files={n["path"]:n.get("technologies",[]) for n in g["nodes"] if n["path"].startswith(prefix)}
    assert len(files)==51
    declared=files[prefix+"package.json"]
    assert len(declared)==50
    for i,t in enumerate(examples):
        assert any((a["id"],a["rule"],a["scope"],a["line"],a.get("version"))==
            (t["id"],"manifest",scope,i+3,"^1.0.0") for a in declared), t
        facts=files[prefix+t["file"]]
        assert {(a["id"],a["scope"]) for a in facts}=={(t["id"],scope)},(t,facts)
        assert any(a["line"]==1 and a["rule"] in {"import","alias","require","dynamic","reexport"} for a in facts),t
        assert any(a["line"]==2 and a["rule"] in {"base","call","member","decorator","component","construct"} for a in facts),t
    findings.update(files)
    assert len({a["id"] for records in findings.values() for a in records})==(90 if mixed else 50)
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
        print("PASS 51 files, all 50 JavaScript and TypeScript profiles alone",flush=True)
        p.goto(url)
        upload(p,suite(True))
        ready(p)
        data=get_export(p,"Download JSON")
        findings=check(json.loads(data))
        print("PASS 235 files, 70 languages, exact 70 links, 90 technologies, 3 scopes",flush=True)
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
        old=os.getenv("RG_MAJOR41_DIST")
        if old:
            p.goto((Path(old)/"import/index.html").resolve().as_uri())
            upload(p,python_suite())
            ready(p)
            legacy=get_export(p,"Download JSON")
            assert json.loads(legacy)["schemaVersion"]=="1.3.0"
            button(p,"Save").click()
            # Historical builds save immediately, before the retention chooser existed.
            expect(button(p,"Saved")).to_be_visible(timeout=20000)
            p.goto(url)
            p.locator("#pick-saved").click()
            button(p,"Open").first.click()
            ready(p)
            migrated=json.loads(get_export(p,"Download JSON"))
            assert migrated["schemaVersion"]=="1.7.0" and len(migrated["nodes"])==43 and migrated["technologyVersion"]==1
            assert {a["id"] for n in migrated["nodes"] for a in n.get("technologies",[])}=={t["id"] for t in python_examples}
            assert migrated["nodes"]==json.loads(legacy)["nodes"]
            print("PASS real Major-4.1 saved workspace migration",flush=True)
        assert not errors,errors
        b.close()

if __name__=="__main__":
    run()
