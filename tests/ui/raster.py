"""Optional refresh of checked-in assets from RepoGraph's own vector geometry."""
import os
import struct
from pathlib import Path
from playwright.sync_api import sync_playwright
from base64 import b64decode

folder = Path("src/shared/brand/assets")
with sync_playwright() as play:
    browser = play.chromium.launch(executable_path=os.getenv("CHROMIUM_BIN"))
    page = browser.new_page()
    icons = {}
    for n in (16, 32, 48, 96, 180, 192, 512):
        svg = (folder / ("favicon.svg" if n == 16 else "master.svg")).read_text()
        pixels = page.evaluate("""async ([svg,n])=>{
          const canvas=document.createElement('canvas');
          canvas.width=canvas.height=n;
          const img=new Image();
          img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
          await img.decode();
          canvas.getContext('2d').drawImage(img,0,0,n,n);
          return canvas.toDataURL().split(',')[1]
        }""", [svg, n])
        icons[n] = b64decode(pixels)
        (Path("public/assets/apple-touch-icon.png") if n == 180 else folder / f"icon-{n}.png").write_bytes(icons[n])
    browser.close()

# ICO directory with PNG payloads at native resolutions.
parts = struct.pack("<HHH", 0, 1, 3)
payload = b""
for n in (16, 32, 48):
    parts += struct.pack("<BBBBHHII", n, n, 0, 0, 1, 32, len(icons[n]), 54+len(payload))
    payload += icons[n]
Path("public/favicon.ico").write_bytes(parts+payload)
