import { brandMark, tabMark } from "../../src/core/contracts/brand.ts";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

export function svg(mark, grid, radius) {
  const circles = mark.points.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${grid} ${grid}" fill="${mark.ink}">
<rect width="${grid}" height="${grid}" rx="${radius}" fill="${mark.paper}"/>
<path d="${mark.links}" stroke="${mark.ink}" stroke-width="${mark.stroke}" stroke-linecap="round" fill="none"/>
${circles}
</svg>
`;
}
for (const [name, content] of [
  ["favicon", svg(tabMark, 16, 4)],
  ["master", svg(brandMark, 24, 6)],
]) {
  const file = `src/shared/brand/assets/${name}.svg`;
  if (process.argv.includes("--write")) writeFileSync(file, content);
  else assert.equal(readFileSync(file, "utf8"), content, name);
}
