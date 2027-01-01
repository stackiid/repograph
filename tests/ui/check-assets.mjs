import "./marks.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const inventory = JSON.parse(readFileSync("tests/ui/assets.json", "utf8"));
for (const [path, digest] of Object.entries(inventory)) {
  const data = readFileSync(path);
  assert.equal(createHash("sha256").update(data).digest("hex"), digest, path);
  if (path.endsWith(".webp")) {
    assert.equal(data.toString("ascii", 0, 4), "RIFF");
    assert.equal(data.toString("ascii", 8, 16), "WEBPVP8 ");
    assert.equal(data.readUInt16LE(26) & 0x3fff, 1000);
    assert.equal(data.readUInt16LE(28) & 0x3fff, 658);
    assert(data.length < 200000);
  } else if (path.endsWith("cover.png") || path.includes("/social")) {
    const [width, height, maxBytes] = path.endsWith("cover.png")
      ? [1536, 1024, 2000000]
      : path.endsWith("social.png") ? [2400, 1260, 3000000] : [1280, 640, 1000000];
    assert.equal(data.readUInt32BE(16), width);
    assert.equal(data.readUInt32BE(20), height);
    assert(data.length < maxBytes);
  } else if (path.endsWith(".png")) {
    const n = path.endsWith("apple-touch-icon.png") ? 180 : +path.match(/(\d+)\.png$/)[1];
    assert.equal(data.readUInt32BE(16), n);
    assert.equal(data.readUInt32BE(20), n);
  }
  if (path.endsWith(".woff2")) assert.equal(data.toString("ascii", 0, 4), "wOF2");
  if (path.endsWith(".ico")) {
    assert.equal(data.readUInt16LE(4), 3);
    [16, 32, 48].forEach((n, i) => {
      const offset = 6 + 16 * i,
        start = data.readUInt32LE(offset + 12);
      assert.equal(data[offset], n);
      assert.deepEqual(
        data.subarray(start, start + data.readUInt32LE(offset + 8)),
        readFileSync("src/shared/brand/assets/icon-" + n + ".png"),
      );
    });
  }
  if (path.endsWith(".svg")) assert(!/<script|<image|onload|href=|url\(/i.test(data.toString()));
}
console.log(
  "PASS",
  Object.keys(inventory).length,
  "reviewed local asset digests, font headers, icon geometry and sizes",
);
