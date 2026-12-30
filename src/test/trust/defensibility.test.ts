import { expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { project } from "../languages/project";
import { maskText } from "../../core/security/secretScanner";
import { serializeProjectSnapshot, readSnapshot } from "../../core/export/snapshot";
const head = "-----BEGIN " + "PRIVATE KEY-----",
  tail = "-----END " + "PRIVATE KEY-----";
const marker = "SYNTHETIC_UNSHARED_51";
it("D1-01 keeps the original line 16 array parseable", async () => {
  const path = "src/test/trust/scanner.test.ts";
  const file = readFileSync(path, "utf8");
  expect(file.split("\n")[15]).toContain(head);
  const g = await project({ [path]: file });
  expect(g.summary.parseErrorCount).toBe(0);
  expect(maskText(file).split("\n")[16]).toMatch(/^    "x+",$/);
});
it("D1-01 preserves offsets, quote pairs, comments and adjacent tokens", async () => {
  const raw = [
    'const a="' + head + '", b="' + marker + '", c="' + tail + '";',
    "/* " + head + "\r\n * " + marker + "\n * " + tail + " */",
    "const d=" +
      String.fromCharCode(96) +
      head +
      "\n" +
      marker +
      "\n" +
      tail +
      String.fromCharCode(96) +
      ";",
    "// café " + head + marker + tail + " " + head + marker + tail,
    'import "./ok"',
  ].join("\n");
  const g = await project({ "a.ts": raw, "ok.ts": "" });
  expect(g.summary.parseErrorCount).toBe(0);
  expect(g.edges[0].evidence[0].line).toBe(raw.split("\n").length);
  expect(g.secretFindings).toHaveLength(5);
  expect(maskText(raw)).toHaveLength(raw.length);
  expect(maskText(raw) + serializeProjectSnapshot(g)).not.toContain(marker);
  expect(readSnapshot(serializeProjectSnapshot(g, true)).graph.sourceContents["a.ts"]).toBe(raw);
  const bad = await project({ "a.ts": "// " + head + "\n// " + marker });
  expect(bad.diagnostics.some((d) => d.id.startsWith("scanner-partial"))).toBe(true);
  expect(serializeProjectSnapshot(bad)).not.toContain(marker);
});
it("D1-03 uses inherited project config, explicit mode and nearest package", async () => {
  const g = await project({
    "cfg/base.json":
      '{"compilerOptions":{"moduleResolution":"bundler","paths":{"thing":["../lib/real"]}}}',
    "app/tsconfig.json": '{"extends":"../cfg/base"}',
    "app/package.json": '{"imports":{"#calc":{"import":"./calc.ts","require":"./calc.cjs"}}}',
    "app/page.ts":
      'import type { T } from "thing";\nimport { x, type Y } from "./display";\nimport("#calc");\nrequire("#calc");',
    "lib/real.ts": "export type T=string",
    "app/display.ts": "export {}",
    "app/display.css": "",
    "app/calc.ts": "export {}",
    "app/calc.cjs": "",
  });
  expect(g.edges.map((e) => e.target).sort()).toEqual([
    "app/calc.cjs",
    "app/calc.ts",
    "app/display.ts",
    "lib/real.ts",
  ]);
  expect(g.edges.find((e) => e.target.endsWith("real.ts"))?.evidence[0]).toMatchObject({
    role: "type",
    endLine: 1,
    endColumn: 32,
  });
  expect(g.edges.find((e) => e.target.endsWith("display.ts"))?.evidence[0]).toMatchObject({
    role: "mixed",
  });
});
it("D1-03 reports loops and missing rules without forcing an ESM or plugin target", async () => {
  const g = await project({
    "tsconfig.json": '{"extends":"./b.json","compilerOptions":{"moduleResolution":"nodenext"}}',
    "b.json": '{"extends":"./tsconfig"}',
    "package.json": '{"type":"module"}',
    "a.ts": 'import "./foo";import "./foo?worker";import "./foo.js";',
    "foo.ts": "export {}",
  });
  expect(g.diagnostics.some((d) => d.message.includes("extends"))).toBe(true);
  expect(g.unresolvedImports).toHaveLength(2);
  expect(g.edges[0].evidence).toHaveLength(1);
});
