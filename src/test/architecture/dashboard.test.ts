import { it, expect } from "vitest";
import { project } from "../languages/project";
import { dashboard } from "../../core/architecture/dashboard";
import { riskMap } from "../../core/architecture/risk";
import { applyRules } from "../../core/rules/apply";
import { emptyRules } from "../../core/contracts/rules";
it("derives inventory, unresolved, language and complexity coverage from real records", async () => {
  const base = await project({
    "a.ts": "import './missing'; import 'react'; if(true){}",
    "b.py": "pass",
    "c.md": "text",
  });
  const d = dashboard(base);
  expect(d.languages).toEqual([
    ["markdown", 1],
    ["python", 1],
    ["typescript", 1],
  ]);
  expect(d.local).toHaveLength(1);
  expect(d).toMatchObject({ measured: 1, decisions: 1, maxNesting: 1 });
  expect(d.policy.violations).toEqual([]);
  expect(dashboard(await project({})).ranked).toEqual([]);
});
it("attributes combined risk to evidence and preserves input and stable ordering", async () => {
  const g = applyRules(
    await project({
      "a/x.ts": "import '../b/y';import '../b/z';import './missing'; if(a)if(b)if(c)if(d) run()",
      "b/y.ts": "import '../a/x'",
      "b/z.ts": "import 'react'",
    }),
    {
      ...emptyRules(),
      layers: [
        { name: "A", paths: ["a/"], allow: [] },
        { name: "B", paths: ["b/"], allow: ["A"] },
      ],
    },
  );
  const before = JSON.stringify(g),
    r = riskMap(dashboard(g));
  expect(r.threshold).toBe(3);
  expect([...r.rows[0].reasons.keys()]).toEqual([
    "Cycle",
    "Unresolved",
    "Hub",
    "Complexity",
    "Rule",
  ]);
  expect(r.rows[2].reasons.size).toBe(0);
  expect(riskMap(dashboard({ ...g, nodes: [...g.nodes].reverse() }))).toEqual(r);
  expect(JSON.stringify(g)).toBe(before);
});
it("uses inclusive syntax thresholds and no high degree signal for a low-degree chain", async () => {
  const g = await project({
    "a.ts": "if(a)x();".repeat(9),
    "b.ts": "if(b)x();".repeat(10),
    "c.py": "pass",
  });
  const map = riskMap(dashboard(g));
  expect(map.rows.map((r) => [r.node.name, r.reasons.size])).toEqual([
    ["b.ts", 1],
    ["a.ts", 0],
    ["c.py", 0],
  ]);
});
