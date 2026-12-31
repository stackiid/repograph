import { expect, it } from "vitest";
import { standard } from "../../core/export/presentation";
import { detailPlan } from "../../core/export/png/details";
import { planPoster } from "../../core/export/png/poster";
import { pixelSize } from "../../core/export/png/resolution";
import { project } from "../languages/project";

it("keeps dense report names large at native size and every dependency in the index", async () => {
  const graph = await project({ "a.ts": "import './b'; /* SECRET_CODE */", "b.ts": "" });
  for (const count of [788, 2500]) {
    const files = Array.from({ length: count }, (_, i) => ({
      ...graph.nodes[0],
      id: String(i),
      path: "src/Module" + i + ".ts",
      name: "Module" + i + ".ts",
    }));
    const edges = Array.from({ length: 816 }, (_, i) => ({
      ...graph.edges[0],
      id: "L" + i,
      source: String(i % 263),
      target: String((i + 1 + Math.floor(i / 263)) % 263),
    }));
    const input = {
      graph: { ...graph, nodes: files, edges },
      files,
      edges,
      style: standard,
      layout: "hierarchical" as const,
    };
    const poster = planPoster(input),
      pixels = pixelSize(poster.size, 8192);
    const height = ((poster.labelHeight ?? 0) * pixels.width) / poster.size.width;
    expect(height).toBeGreaterThan(count === 788 ? 17 : 9);
    const svg = poster.svg("2026-12-31T12:00:00Z");
    const points = svg.match(/<g transform="translate\([^)]*\)"><title>/g);
    expect(new Set(points).size).toBe(count);
    expect(svg).not.toContain("SECRET_CODE");
    const plan = detailPlan(files, edges);
    expect(plan.pages.flatMap((p) => p.files)).toHaveLength(count);
    expect(plan.index.links).toHaveLength(816);
    expect(plan.index.links.some((l) => l.fromPage !== l.toPage)).toBe(true);
    expect(JSON.stringify(plan.index)).not.toContain("SECRET_CODE");
    expect(plan.pages.flatMap((p) => p.edges)).toHaveLength(
      plan.index.links.filter((l) => l.fromPage === l.toPage).length,
    );
    expect(() => detailPlan(files.slice(0, 1), edges)).toThrow(/both endpoints/);
  }
}, 30000);
