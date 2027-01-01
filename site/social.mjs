// Regenerate the public exports from the original composition with ImageMagick 7.
// This is an authoring command. Production builds use the checked-in files.
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";

const source = "site/assets/cover.png";
const out = "public/assets";
mkdirSync(out, {recursive:true});
const inputSize = execFileSync("magick", ["identify", "-format", "%wx%h", source], {encoding:"utf8"});
if (inputSize !== "1536x1024") throw new Error("Check the crop coordinates for the new master.");
for (const [filename, size, height, offset] of [
  ["social.png", "2400x1260", 806, 78],
  ["social-1280x640.png", "1280x640", 768, 98],
  ["social-1000x658.webp", "1000x658", 1011, 6],
]) {
  const webp = filename.endsWith(".webp");
  execFileSync("magick", [
    source, "-crop", `1536x${height}+0+${offset}`, "+repage",
    "-filter", "Lanczos", "-resize", size + "^", "-gravity", "center", "-extent", size,
    "-alpha", "off", "-colorspace", "sRGB", "-depth", "8", "-strip",
    ...(webp ? ["-quality", "95", "-define", "webp:method=6", "-define", "webp:use-sharp-yuv=true"]
             : ["-define", "png:compression-level=9", "-define", "png:color-type=2"]),
    out + "/" + filename,
  ]);
}
