import { svgLimits } from "../../core/export/limits";
import { expect, it } from "vitest";
import { project } from "../languages/project";
import { planPoster } from "../../core/export/png/poster";
import { pixelSize, pngEdges, checkPixels } from "../../core/export/png/resolution";
import { brandMark } from "../../core/contracts/brand";
import { standard } from "../../core/export/presentation";
import { stamp } from "../../core/export/png/annotations";
import { layouts } from "../../core/graph/layoutEngine";
import type { LayoutMode } from "../../core/contracts/types";
const date = "2026-12-13T15:16:17+05:00";
it("keeps separate UTC dates, actual project identity, import type and branding", async () => {
  const graph = await project({ "src/main.ts": "import './b'", "src/b.ts": "import './main'" });
  graph.analyzedAt = "2026-08-14T04:00:00Z";
  const p = planPoster({
    graph,
    files: graph.nodes,
    edges: graph.edges,
    layout: "hierarchical",
    style: { ...standard, title: "Architecture review", notes: "Selected relationships" },
  });
  const svg = p.svg(date);
  for (const text of [
    "Static fixture",
    "Local ZIP",
    "RepoGraph",
    brandMark.links,
    "13 Dec 2026   10:16:17 UTC",
    "14 Aug 2026   04:00:00 UTC",
    "Project cycle groups",
    "TYPESCRIPT 2",
    "LEGEND",
    "Dynamic / re-export",
    "Selected relationships",
    "Architecture review",
    "Uses dependency",
    "Entry candidate",
    "Cycle member",
  ])
    expect(svg).toContain(text);
  expect(svg).toBe(p.svg(date));
  expect(stamp("bad")).toBe("Unavailable");
});
it("escapes injected labels, excludes source and origin and respects filter scope", async () => {
  const graph = await project(
    { "main.ts": "import './lib'; // PRIVATE_LINE", "lib.ts": "", "omitted.md": "hidden" },
    { name: '<&"\\name>', sourceOriginLabel: "sensitive-origin" },
  );
  const files = graph.nodes.filter((n) => n.name === "main.ts");
  const svg = planPoster({
    graph,
    files,
    edges: [],
    layout: "tree",
    style: {
      ...standard,
      title: "<script>alert(1)</script>",
      notes: '<image href="https://bad"/>\u0000\u202E',
    },
  }).svg(date);
  expect(svg).toContain("&lt;script&gt;");
  expect(svg).toContain("&lt;&amp;&quot;");
  expect(svg).not.toMatch(/<script|<image|PRIVATE_LINE|sensitive-origin|omitted.md|[\u0000\u202E]/);
  expect(svg).toContain("1 / 3");
  expect(svg).toContain("0 / 1");
  expect(svg.match(/<title>/g)).toHaveLength(1);
});
it("reflects theme, transparency, legend, diagram ratio and all layout modes", async () => {
  const graph = await project({ "src/a.ts": "import('./b')", "src/b.ts": "" });
  const input = {
    graph,
    files: graph.nodes,
    edges: graph.edges,
    style: { ...standard, theme: "dark", background: "transparent", legend: false } as const,
  };
  for (const layout of Object.keys(layouts) as LayoutMode[]) {
    const plan = planPoster({ ...input, layout }, false),
      svg = plan.svg(date);
    expect(svg).toContain(layouts[layout]);
    expect(svg).toContain('stroke-dasharray="7 4"');
    expect(svg).toContain("#fff3de");
    expect(svg).not.toMatch(/LEGEND|fill="url\(#grid\)"|NaN|Infinity/);
    expect(svg).toContain('height="750"');
  }
});
it("supports empty selection and rejects inconsistent or oversized selections", async () => {
  const graph = await project({ "a.ts": "import './b'", "b.ts": "" });
  const empty = { graph, files: [], edges: [], style: standard, layout: "directory" as const };
  expect(planPoster(empty).svg(date)).toContain("Empty graph selection");
  expect(() => planPoster({ ...empty, edges: graph.edges })).toThrow(/links/);
  expect(() =>
    planPoster({ ...empty, files: Array(svgLimits.files + 1).fill(graph.nodes[0]) }),
  ).toThrow(/limit/);
  expect(() =>
    planPoster({ ...empty, edges: Array(svgLimits.edges + 1).fill(graph.edges[0]) }),
  ).toThrow(/limit/);
  expect(() => planPoster({ ...empty, style: { ...standard, width: Infinity } })).toThrow(/width/);
});
it("wraps long flows and separates isolates without dropping a file or mutating the graph", async () => {
  const graph = await project(
    Object.fromEntries(
      Array.from({ length: 81 }, (_, i) => [
        "x" + i + ".ts",
        i > 0 && i < 80 ? "import './x" + (i - 1) + "'" : "",
      ]),
    ),
  );
  const state = JSON.stringify(graph);
  const args = {
    graph,
    files: graph.nodes,
    edges: graph.edges,
    style: standard,
    layout: "hierarchical" as const,
  };
  const poster = planPoster(args),
    original = planPoster(args, false);
  expect(poster.labelHeight ?? 0).toBeGreaterThan(3 * (original.labelHeight ?? 0));
  expect(poster.svg(date)).toContain("No visible links · 1");
  expect(poster.svg(date).match(/<g transform="translate\([^)]*\)"><title>/g)).toHaveLength(81);
  expect(poster.svg(date).match(/confirmed<\/title>/g)).toHaveLength(79);
  expect(JSON.stringify(graph)).toBe(state);
});
it("keeps exact long edge and nearest aspect ratio in either orientation", () => {
  for (const edge of pngEdges) {
    expect(pixelSize({ width: 2, height: 1 }, edge)).toEqual({ width: edge, height: edge / 2 });
    expect(pixelSize({ width: 1, height: 3 }, edge)).toEqual({
      width: Math.round(edge / 3),
      height: edge,
    });
  }
  for (const width of [NaN, Infinity, 16385, -1, 0, 4.5])
    expect(() => checkPixels({ width, height: 20 })).toThrow();
  expect(() => pixelSize({ width: 0, height: 1 }, 8192)).toThrow();
});
