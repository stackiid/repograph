"""Validate exported PNGs with separate readers and compare a single-canvas reference."""
import base64
import io
import re
import struct
import zlib
from email.utils import parsedate_to_datetime
from xml.etree import ElementTree
from PIL import Image, ImageChops, ImageStat


def inspect_png(data, name, preview, edge):
    assert data.startswith(b"\x89PNG\r\n\x1a\n")
    root = ElementTree.fromstring(preview)
    assert "PRIVATE_LINE" not in preview
    assert not any(n.tag.endswith(("script", "image")) for n in root.iter())
    start = 8
    parts = []
    while start < len(data):
        size, kind = struct.unpack_from(">I4s", data, start)
        end = start + 8 + size
        assert zlib.crc32(data[start+4:end]) == struct.unpack_from(">I", data, end)[0]
        parts.append((kind, data[start+8:end]))
        start = end + 4
    assert start == len(data) and parts[-1] == (b"IEND", b"")
    assert parts[0][0] == b"IHDR"
    assert {k for k, _ in parts} == {b"IHDR", b"sRGB", b"pHYs", b"tEXt", b"IDAT", b"IEND"}
    width, height = struct.unpack(">II", parts[0][1][:8])
    assert max(width, height) == edge and min(width, height) > 0
    assert name.endswith(f"-{width}x{height}.png") and re.fullmatch(r"[a-z0-9_-]+\.png",name)
    aspect = float(root.attrib["width"]) / float(root.attrib["height"])
    assert abs(width / height - aspect) < 0.001
    # Check all rows of large exports without allocating a full 16K bitmap.
    reader = zlib.decompressobj()
    count = 0
    for tag, content in parts:
        if tag == b"IDAT":
            count += len(reader.decompress(content))
    assert reader.eof and not reader.unused_data and count == height * (4 * width + 1)
    previous = Image.MAX_IMAGE_PIXELS
    try:
        # Only for this bounded local fixture, after checking both dimensions.
        Image.MAX_IMAGE_PIXELS = 16384 ** 2
        with Image.open(io.BytesIO(data)) as img:
            assert img.size == (width, height) and img.mode == "RGBA"
            assert all(abs(d - 300) < 0.1 for d in img.info["dpi"])
            assert img.info["Software"] == "RepoGraph"
            created = parsedate_to_datetime(img.info["Creation Time"])
            assert created.strftime("%H:%M:%S UTC") in preview
            assert created.strftime("%d %b %Y") in preview
            img.verify()
    finally:
        Image.MAX_IMAGE_PIXELS = previous
    print("PASS PNG", name, len(data), "bytes, signature, CRC, all rows, dimensions, UTC and print density", flush=True)
    return width, height


def compare_pixels(page, preview, size, data):
    # Draw the same vector in one pass without the application's strip or PNG writer.
    raw = page.evaluate("""async ([svg,w,h])=>{
      const doc = new DOMParser().parseFromString(svg,"image/svg+xml");
      doc.documentElement.setAttribute("width",w);
      doc.documentElement.setAttribute("height",h);
      const image = new Image();
      image.src=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(doc)],{type:"image/svg+xml"}));
      await image.decode();
      const c=document.createElement("canvas"); c.width=w; c.height=h;
      c.getContext("2d",{willReadFrequently:true}).drawImage(image,0,0);
      URL.revokeObjectURL(image.src);
      return c.toDataURL("image/png").split(",")[1];
    }""",[preview, *size])
    with Image.open(io.BytesIO(data)) as actual, Image.open(io.BytesIO(base64.b64decode(raw))) as expected:
        assert actual.size == expected.size == size
        diff = ImageChops.difference(actual, expected.convert("RGBA"))
        mean = ImageStat.Stat(diff).mean
        print("Single-canvas reference, mean absolute RGBA error", mean, flush=True)
        assert max(mean) < 0.1
        assert actual.getpixel((0,0))[3] == 255
        assert len(actual.convert("RGB").getcolors(1000000)) > 100
        # Brand, heading, graph, legend and footer each carry real ink.
        for y0, y1 in ((0,.08),(.11,.19),(.27,.68),(.81,.89),(.91,1)):
            crop = actual.crop((0, int(y0*size[1]), size[0], int(y1*size[1])))
            assert min(crop.getextrema()[0]) < 120, (y0,y1)
