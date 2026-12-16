import { paginate } from "../../core/export/report/paginate";
import { it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { project } from "../languages/project";
import { printModel, pageSize, sectionLimit } from "../../core/export/report/printModel";
import { ReportPages } from "../../features/export/print/ReportPages";
it("prints bounded groups, totals, timestamp, caveats and actual line evidence without source", async () => {
  const graph = await project({
    "a.ts": "//DO_NOT_PRINT\nimport './b'",
    "b.ts": "import './a'",
    "c.ts": "import './missing' //DO_NOT_PRINT",
  });
  const html = renderToStaticMarkup(
    <ReportPages
      graph={graph}
      scope="3 files"
      title="<img onerror=x>"
      image="blob:local"
      dark={false}
    />,
  );
  for (const token of [
    "Dependency metrics",
    "Review findings",
    "Dependency cycles",
    "Unresolved imports",
    "Relationship evidence",
    "L2:1 · a.ts",
    "Static analysis",
    graph.analyzedAt,
    "&lt;img onerror=x&gt;",
  ])
    expect(html).toContain(token);
  expect(html).not.toContain("DO_NOT_PRINT");
});
it("breaks records across pages and reports omissions", async () => {
  const g = await project(
    Object.fromEntries(Array.from({ length: 31 }, (_, i) => [i + ".ts", "export const f=1"])),
  );
  const { pages } = printModel(g);
  const metrics = pages.filter((p) => p.heading === "Dependency metrics");
  expect(metrics).toHaveLength(sectionLimit / pageSize);
  expect(metrics[0].description).toMatch(/7 omitted/);
  expect(pages.every((p) => p.rows.length <= pageSize)).toBe(true);
});

it("packs short sections together while keeping page order and limits", () => {
  const short = {
    heading: "Example",
    description: "",
    rows: [{ heading: "example", detail: "detail" }],
  };
  const full = { ...short, rows: Array(6).fill(short.rows[0]) };
  expect(paginate([short, short, full, short])).toEqual([[short, short], [full], [short]]);
});
