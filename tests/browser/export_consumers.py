"""Read exported files with independent local consumers. No remote renderer is used."""
import csv
import io
import json
import os
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

from phase01 import ROOT


def graph_contract(graph):
    import jsonschema
    schema = json.loads((ROOT / "docs/contracts/graph-1.2.0.schema.json").read_text())
    jsonschema.Draft202012Validator.check_schema(schema)
    jsonschema.validate(graph, schema)


def bundle_contract(raw, source):
    import jsonschema
    with zipfile.ZipFile(io.BytesIO(raw)) as archive:
        assert archive.testzip() is None
        assert sorted(archive.namelist()) == ["graph.json", "manifest.json"]
        manifest = json.loads(archive.read("manifest.json"))
        schema = json.loads((ROOT / "docs/contracts/bundle-1.schema.json").read_text())
        jsonschema.validate(manifest, schema)
        graph = json.loads(archive.read("graph.json"))
        graph_contract(graph)
        assert bool(graph["sourceContents"]) == source
        assert manifest["sourceCount"] == len(graph["sourceContents"])
        assert manifest["mode"] == ("source" if source else "analysis")
        assert (b"PRIVATE_LINE" in archive.read("graph.json")) == source


def check_svg(raw):
    root = ET.fromstring(raw)
    ns = "{http://www.w3.org/2000/svg}"
    assert root.tag == ns+"svg" and root.get("viewBox") == "0 0 1024 640"
    assert root.find(ns+"title").text == 'Design <img> "review"'
    assert "Notes & details" in root.find(ns+"desc").text
    for element in root.iter():
        assert element.tag in {ns+s for s in ("svg", "title", "desc", "defs", "marker", "rect", "text", "g", "path", "circle")}
        assert not any("href" in a or a.startswith("on") for a in element.attrib)
    assert b"PRIVATE_LINE" not in raw and b"Arrow =" not in raw
    assert b"marker-end" in raw and b"#1b1918" in raw


def check_csv(raw):
    rows = list(csv.DictReader(io.StringIO(raw.decode(), newline="")))
    assert any(row["target_file"] == """'=rates,"abc".ts""" for row in rows), rows[:3]
    assert all(len(r) == 10 and None not in r for r in rows)


def check_text_formats(browser, mermaid, markdown):
    page = browser.new_page()
    page.route("**/*", lambda route: route.abort())
    page.add_script_tag(path=os.environ["MERMAID_JS"])
    page.add_script_tag(path=os.environ["MARKED_JS"])
    page.evaluate("mermaid.initialize({startOnLoad:false,securityLevel:'strict'})")
    assert "flowchart BT" in mermaid and "PRIVATE_LINE" not in mermaid
    assert "PRIVATE_LINE" not in markdown and "Closed path" in markdown
    result = page.evaluate("""async ([m,md]) => {
        const parsed = await mermaid.parse(m);
        const output = await mermaid.render("fixtureDiagram",m);
        const doc = new DOMParser().parseFromString(marked.parse(md),"text/html");
        return [!!parsed,output.svg.includes("<svg"),doc.querySelectorAll('a,img,script,iframe,svg').length,
                doc.querySelectorAll("table").length, doc.body.textContent.includes("main.ts:2:1")];
    }""", [mermaid, markdown])
    assert result[:3] == [True, True, 0] and result[3] >= 3 and result[4], result
    page.close()


def check_pdf(raw, expected):
    from pypdf import PdfReader
    pdf = PdfReader(io.BytesIO(raw))
    pages = [p.extract_text() for p in pdf.pages]
    assert len(pages) == expected, [p[:70] for p in pages]
    for i, p in enumerate(pages, 1):
        assert f"{i} / {expected}" in p, p[-180:]
    content = " ".join(" ".join(pages).split())
    for s in ["Static analysis", "Dependency metrics", "Review findings", "Relationship evidence",
              "Dependency cycles", "Unresolved imports", "main.ts", "L2:1", "Analyzed"]:
        assert s in content, s
    assert "PRIVATE_LINE" not in content and "Download JSON" not in content
    print("PASS independent PDF reader,", expected, "pages with footers, evidence and scope")
