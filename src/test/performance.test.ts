import { it, expect } from "vitest";

import { analyzeExtractedFiles } from "../core/analysis/analyzeProject";

it("analyzes small, medium and large TypeScript dependency chains", async () => {
  for (const n of [2, 20, 200, 800]) {
    const samples = [];
    for (let i = 0; i < 3; i++) {
      const files = Array.from({ length: n }, (_, j) => {
        const content = j
          ? `import { f as previous } from './f${j - 1}';\nexport function f() {return previous()}`
          : "export function f() {return 1}";
        return { path: `src/f${j}.ts`, content, sizeBytes: content.length };
      });
      const graph = await analyzeExtractedFiles({
        name: "Compatibility",
        sourceKind: "zip-upload",
        sourceOriginLabel: "Local ZIP",
        isDemo: false,
        files,
      });
      expect(graph.nodes.length).toBe(n);
      expect(graph.edges.length).toBe(n - 1);
      samples.push(graph.summary.timings.totalMs);
    }
    if (process.env.REPOGRAPH_BENCHMARK) console.log(n, JSON.stringify(samples));
  }
});
