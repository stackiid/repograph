import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { TechnologyIcon } from "../../features/technologies/Icon";
import { technologyGlyphs } from "../../shared/ui/technologyGlyphs";
import { technologies } from "../../core/technologies/registry";
import { compileSearch } from "../../core/graph/search";
import { generateArchitectureMarkdownReport } from "../../core/export/markdown";
import { printModel } from "../../core/export/report/printModel";
import { project } from "./project";
it("ships a distinct local vector symbol and filter for each entry", () => {
  expect(new Set(technologies.map((t) => technologyGlyphs[t.id].icon[4])).size).toBe(40);
  for (const p of technologies) {
    const html = renderToStaticMarkup(<TechnologyIcon id={p.id} />);
    expect(html).toContain("<svg");
    expect(html).toContain('title="' + p.name + '"');
  }
});
it("filters evidence on the same technology and scopes both summaries and detailed reports", async () => {
  const g = await project({
    "service/app.py": "import numpy as arr\nimport requests\nx=arr.array([5])\n# private-text",
    "service/requirements.txt": "numpy==1.26.2",
    "api/main.py": "import numpy",
    "api/pyproject.toml": "[project]\ndependencies=['numpy']",
    "api/uv.lock": '[[package]]\nname="httpx"',
  });
  const match = (raw: string) => g.nodes.filter(compileSearch(g, raw).matches).map((n) => n.path);
  expect(match("tech:requests evidence:usage")).toEqual([]);
  expect(match("lang:python tech:numpy evidence:usage")).toEqual(["service/app.py"]);
  expect(match("tech:numpy scope:api")).toEqual(["api/main.py", "api/pyproject.toml"]);
  expect(match("tech:httpx evidence:locked")).toEqual(["api/uv.lock"]);
  expect(compileSearch(g, "tech:unknown").error).not.toBe("");
  const md = generateArchitectureMarkdownReport(g);
  expect(md).toContain("NumPy");
  expect(md).not.toContain("private-text");
  expect(printModel(g).pages.find((p) => p.heading === "Python technologies")?.rows).toHaveLength(
    4,
  );
});
