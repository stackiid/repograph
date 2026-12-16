import { it, expect } from "vitest";
import { project } from "../languages/project";
import { generateArchitectureMarkdownReport as report } from "../../core/export/markdown";
import { markdownEncoder } from "../../core/export/report/markdownText";
it("is reproducible for a single analysis and uses real locations, entries, language and evidence", async () => {
  const g = await project({
    "main.ts": "// NEVER_PRINT\nimport './b';",
    "b.ts": "import './main'",
    "file.py": "pass",
  });
  const md = report(g);
  expect(md).toBe(report(structuredClone(g)));
  for (const part of [
    "Languages and retained files",
    "| typescript | 2 |",
    "Entry · main.ts",
    "main.ts:2:1 to b.ts",
    "Closed path",
    "Dependency overview",
    "Methodological caveats",
    g.analyzedAt,
  ])
    expect(md).toContain(part);
  expect(md).not.toContain("NEVER_PRINT");
});
it("prevents raw markup, tables, links, headings and oversized text fields", async () => {
  const g = await project(
    { "a.ts": "" },
    { name: "<svg> [open](javascript:x)\n## forged | \x60 https://example.org" },
  );
  const md = report(g);
  expect(md).not.toMatch(/<svg>|\[open\]|\n## forged|https:\/\/example/);
  expect(md).toContain("&#124;");
  expect(() => markdownEncoder()("x".repeat(262145))).toThrow(/limit/);
});
