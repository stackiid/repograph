"""Rebuild the card from bundled fonts, the logo and a diagram of the demo."""
from pathlib import Path
from subprocess import check_output
import os
from playwright.sync_api import sync_playwright

if __name__ == "__main__":
    html = check_output(["node","site/social.mjs"],text=True)
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
        page=b.new_page(viewport={"width":1200,"height":630},device_scale_factor=1)
        page.route("**/*",lambda route:route.abort())
        page.set_content(html)
        page.evaluate("document.fonts.ready")
        assert page.evaluate("""() => document.fonts.check("24px Mono") &&
          document.fonts.check("77px Inter") &&
          [...document.querySelectorAll(".node")].every(n=>n.scrollWidth<=n.clientWidth)
          && document.body.scrollHeight === 630""")
        image=page.screenshot()
        assert len(image)<200000
        Path("site/assets/social.png").write_bytes(image)
        b.close()
