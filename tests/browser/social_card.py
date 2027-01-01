"""Check the three published artboards in a browser without using a network."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

def check_cards():
    root = Path(__file__).resolve().parents[2]
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
        page = browser.new_page()
        page.context.set_offline(True)
        for name, width, height in [
            ("social.png", 2400, 1260),
            ("social-1280x640.png", 1280, 640),
            ("social-1000x658.webp", 1000, 658),
        ]:
            asset = root / "public/assets" / name
            target = root / "dist/assets" / name
            assert asset.read_bytes() == target.read_bytes()
            page.goto(target.as_uri())
            size = page.locator("img").evaluate("""async image => {
                await image.decode();
                return [image.naturalWidth, image.naturalHeight];
            }""")
            assert size == [width, height], (name, size)
            print("PASS decoded", name, width, height)
        browser.close()

if __name__ == "__main__":
    check_cards()
