import { rows } from "../../site/pages/example.mjs";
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
  const editor = readFileSync("src/features/source-viewer/editor.css", "utf8");
  const syntax = editor.split(".source-scroll {")[theme === "light" ? 1 : 2].split("}")[0];
  const palette = [...syntax.matchAll(/--(syntax-[a-z]+|cursor-line):\s*#([0-9a-f]{6});/g)];
  assert.equal(palette.length, 11);
  for (const [, key, value] of palette) colors[key] = luminance(value);
  for (const [_, key] of palette) {
    if (key === "cursor-line") continue;
    check(key, "paper");
    check(key, "cursor-line");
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
for (const [from, to, symbol, path, line] of rows) {
  const source = demo
    .split('"src/' + from + '": `')[1]
    .split("`")[0]
    .split("\n");
  assert.equal(source[line - 1], "import { " + symbol + ' } from "' + path + '";');
  assert(demo.includes(to));
}
console.log("PASS theme and syntax contrasts and all four source examples");
