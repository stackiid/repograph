import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const css = readFileSync("src/shared/theme/palette.css", "utf8");
function luminance(hex) {
  const linear = hex.match(/../g).map((c) => {
    const v = parseInt(c, 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}
for (const theme of ["light", "dark"]) {
  const block = css.split('[data-theme="' + theme + '"] {')[1].split("}")[0];
  const colors = Object.fromEntries(
    [...block.matchAll(/--([a-z-]+):\s*#([0-9a-f]{6});/g)].map(([, key, c]) => [key, luminance(c)]),
  );
  function check(a, b, min = 4.5) {
    const lo = Math.min(colors[a], colors[b]),
      hi = Math.max(colors[a], colors[b]);
    const ratio = (hi + 0.05) / (lo + 0.05);
    assert(ratio >= min, theme + " " + a + " / " + b + " " + ratio);
    return ratio.toFixed(2);
  }
  for (const bg of ["paper", "surface", "quiet"]) {
    for (const text of ["ink", "subtext", "action", "focus", "warning", "danger"]) check(text, bg);
    check("connector", bg, 3);
  }
  check("strong-action", "on-action");
  console.log(
    theme,
    "text",
    check("ink", "surface"),
    "secondary",
    check("subtext", "surface"),
    "button",
    check("action", "on-action"),
    "line",
    check("connector", "paper", 3),
  );
}
const demo = readFileSync("src/core/demo/sampleProjects.ts", "utf8");
const lines = demo.split('"src/main.tsx": `')[1].split("`")[0].split("\n");
assert.equal(lines[2], 'import { App } from "./App";');
for (const target of ["TopNav", "CatalogPage", "CheckoutPage"])
  assert(demo.includes("import { " + target + " }"));
console.log("PASS theme contrasts and source for example");
