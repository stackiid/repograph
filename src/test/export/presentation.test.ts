import { it, expect } from "vitest";
import { project } from "../languages/project";
import { generateStandaloneSvg } from "../../core/export/svg";
import { standard, presentation } from "../../core/export/presentation";
it("renders custom title, notes, dimensions, theme, labels, spacing and background", async () => {
  const g = await project({ "src/a.ts": "import './b'", "src/b.ts": "" });
  const svg = generateStandaloneSvg(g.name, g.nodes, g.edges, "tree", {
    width: 960,
    height: 600,
    labels: "paths",
    theme: "dark",
    background: "transparent",
    spacing: 1.6,
    title: "<Header>",
    notes: "John & Kim",
    legend: false,
  });
  expect(svg).toContain('width="960" height="600"');
  expect(svg).toContain("&lt;Header&gt;");
  expect(svg).toContain("John &amp; Kim");
  expect(svg).toContain("src/a.ts");
  expect(svg).toContain("#17252d");
  expect(svg).not.toContain("Dashed =");
  expect(svg).not.toContain('width="100%"');
  const compact = generateStandaloneSvg(g.name, g.nodes, g.edges, "tree", { spacing: 1 });
  expect(compact).toContain("Dashed =");
  expect(compact.match(/translate\([^)]+\)/g)).not.toEqual(svg.match(/translate\([^)]+\)/g));
});
it("rejects malformed presentation settings", () => {
  expect(presentation()).toEqual(standard);
  for (const change of [
    { width: 0 },
    { height: Infinity },
    { height: 420.5 },
    { width: 4097 },
    { notes: "x".repeat(161) },
    { title: "y".repeat(81) },
    { spacing: NaN },
  ])
    expect(() => presentation(change)).toThrow();
});
