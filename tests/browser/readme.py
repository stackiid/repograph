"""Render README diagrams with the same isolated Mermaid dependency used for exports."""
from pathlib import Path
import os
import re
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[2]


def check_readme():
    source = (root / "README.md").read_text(encoding="utf8")
    diagrams = re.findall(r"^```mermaid\n(.*?)^```$", source, re.M | re.S)
    assert 6 <= len(diagrams) <= 8
    with sync_playwright() as engine:
        browser = engine.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
        page = browser.new_page()
        page.route("**/*", lambda route: route.abort())
        page.set_content("<html lang='en'><body><main></main></body></html>")
        page.add_script_tag(path=os.environ["MERMAID_JS"])
        page.add_script_tag(path=os.environ["MARKED_JS"])
        assert page.evaluate("""source => {
          const template = document.createElement('template');
          template.innerHTML = marked.parse(source);
          return template.content.querySelectorAll('pre code.language-mermaid').length;
        }""", source) == len(diagrams)
        page.evaluate("mermaid.initialize({startOnLoad:false,securityLevel:'strict'})")
        for index, code in enumerate(diagrams):
            nodes = page.evaluate("""async ([id,graph])=>{
              const {svg}=await mermaid.render('chart'+id,graph);
              const dom=new DOMParser().parseFromString(svg,'image/svg+xml');
              return dom.querySelectorAll('g.node').length;
            }""", [index, code])
            assert nodes >= 3, index
        browser.close()
    print("PASS README Markdown and", len(diagrams), "rendered flowcharts")


if __name__ == "__main__":
    check_readme()

