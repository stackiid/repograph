import { it, expect } from "vitest";
import { project } from "../languages/project";
import { applyRules } from "../../core/rules/apply";
import { preset } from "../../core/rules/presets";
import { generateArchitectureMarkdownReport } from "../../core/export/markdown";
import { validateGraph } from "../../core/contracts/validateGraph";
import { validateRules } from "../../core/rules/schema";
it("reports the cycle path, all members, exact offending source, metrics, signals and escaped candidates", async () => {
  const g = applyRules(
    await project({
      "src/ui/<x>.ts": "import '../data/y'",
      "src/data/y.ts": "import '../ui/<x>'",
      "orphan.ts": "export function alone(){}",
    }),
    preset("Layers"),
  );
  const md = generateArchitectureMarkdownReport(g);
  for (const s of [
    "Members",
    "Closed path",
    "src/ui/&#60;x&#62;.ts:1",
    "Degree centrality",
    "Unreachable",
    "Folder cohesion",
    "alone",
    "Layer",
    "Cycle",
  ])
    expect(md).toContain(s);
  expect(md).not.toContain("<x>");
});
it("rejects forged paths and measurements even with real node identifiers", async () => {
  const g = await project({ "a.ts": "import './b'", "b.ts": "import './a'" });
  const wrong = structuredClone(g);
  wrong.cycles[0].cyclePath = ["a.ts", "a.ts"];
  expect(() => validateGraph(wrong)).toThrow(/cycle/);
  g.nodes[0].metrics.fanIn = 40;
  expect(() => validateGraph(g)).toThrow(/metrics/);
});
it("keeps all presets valid and isolated", () => {
  for (const label of ["Layers", "Packages", "Reset"] as const) {
    const value = preset(label);
    validateRules(value);
    value.entries = ["a"];
    expect(preset(label).entries).toBeNull();
  }
});
