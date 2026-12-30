import { it, expect } from "vitest";
import { project } from "../languages/project";
import { emptyRules, type RuleSet } from "../../core/contracts/rules";
import { parseRules, validateRules } from "../../core/rules/schema";
import { evaluateRules } from "../../core/rules/evaluate";
import { applyRules } from "../../core/rules/apply";
import { validateGraph, validateWorkspace } from "../../core/contracts/validateGraph";
import { serializeProjectSnapshot, parseAndValidateSnapshotJson } from "../../core/export/snapshot";
const fixture = () =>
  project({
    "ui/view.ts": "import '../data/db'",
    "data/db.ts": "import '../ui/view'",
    "ui2/testcase.ts": "import '../data/db'",
  });
const rules = (): RuleSet => ({
  ...emptyRules(),
  layers: [
    { name: "View", paths: ["ui/"], allow: ["Data"] },
    { name: "Data", paths: ["data/"], allow: [] },
  ],
  owners: [
    { name: "Team A", paths: ["ui/"], allow: null, deny: ["Team B"] },
    { name: "Team B", paths: ["data/"], allow: [], deny: [] },
  ],
});
it("checks mapped layer directions and retains every violating line", async () => {
  const g = await fixture(),
    r = evaluateRules(g, rules());
  expect(r.layerChecks).toBe(2);
  expect(r.violations.filter((v) => v.kind === "Layer").map((v) => v.edge.source)).toEqual([
    "data/db.ts",
  ]);
  expect(r.violations[0].edge.evidence[0].line).toBe(1);
  expect(evaluateRules(g, emptyRules()).violations).toEqual([]);
});
it("handles independent ownership directions, explicit exceptions and excluded endpoints", async () => {
  const g = await fixture(),
    r = rules();
  expect(evaluateRules(g, r).violations.filter((v) => v.kind === "Boundary")).toHaveLength(2);
  r.owners[1].allow = ["Team A"];
  expect(evaluateRules(g, r).violations).toHaveLength(2);
  r.exceptions = [{ from: "ui/view.ts", to: "data/" }];
  expect(evaluateRules(g, r)).toMatchObject({ exceptedEdges: 1, violations: [{ kind: "Layer" }] });
  r.exclude = ["data/"];
  expect(evaluateRules(g, r)).toMatchObject({ excludedEdges: 3, violations: [] });
});
it("distinguishes sibling prefixes, rejects overlapping and conflicting assignments and warns on unmatched paths", async () => {
  const g = await fixture(),
    r = rules();
  r.owners[0].paths.push("missing/");
  expect(evaluateRules(g, r).warnings[0]).toMatch(/missing/);
  r.owners[0].paths.push("data/db.ts");
  expect(() => evaluateRules(g, r)).toThrow(/Ambiguous owner/);
  r.owners[0].paths.pop();
  r.owners[0].allow = ["Team B"];
  expect(() => evaluateRules(g, r)).toThrow(/conflicting/);
  expect(() => evaluateRules({ ...g, edges: [{ ...g.edges[0], evidence: [] }] }, rules())).toThrow(
    /evidence/,
  );
});
it("rejects unknown targets, incompatible versions, wildcards, extra keys, bad paths, duplicate keys and oversized files", () => {
  for (const path of ["a//", "..", "/src", "x/../../y", "*", "./a.ts", ""]) {
    expect(() => validateRules({ ...rules(), exclude: [path] })).toThrow();
  }
  expect(() => validateRules({ ...rules(), layers: [rules().layers[0]] })).toThrow(/Unknown/);
  expect(() => parseRules('{"version":2,"version":1}')).toThrow(/Duplicate/);
  expect(() => parseRules("{")).toThrow(/syntax/);
  expect(() => parseRules("a".repeat(65537))).toThrow(/64/);
  for (const diff of [
    { version: 2 },
    { extra: false },
    { entries: [] },
    { layers: [...rules().layers, rules().layers[0]] },
  ])
    expect(() => validateRules({ ...rules(), ...diff })).toThrow();
});
it("previews without mutating, persists overrides, rejects forged policies and reads schema 1.1", async () => {
  const base = await fixture(),
    r = rules();
  r.entries = ["ui/view.ts"];
  const g = applyRules(base, parseRules(JSON.stringify(r)));
  expect(base.rules).toEqual(emptyRules());
  expect(g.nodes[0].metrics.depthFromEntry).toBe(1);
  const decoded = parseAndValidateSnapshotJson(serializeProjectSnapshot(g));
  expect(decoded.rules).toEqual(r);
  const workspace = {
    graph: g,
    schemaVersion: g.schemaVersion,
    id: g.id,
    name: g.name,
    isDemo: false,
    sourceOriginLabel: "test",
    savedAt: g.analyzedAt,
    nodeCount: g.nodes.length,
    edgeCount: g.edges.length,
    includesSourceText: true,
    estimatedBytes: 500,
  };
  expect(validateWorkspace(workspace).graph.rules).toEqual(r);
  expect(() => validateGraph({ ...g, rules: { ...r, entries: ["ghost.ts"] } })).toThrow(/Entry/);
  expect(() =>
    validateWorkspace({ ...workspace, graph: { ...g, rules: { ...r, version: 2 } } }),
  ).toThrow();
  // The archived format predates end coordinates and statement roles.
  const old = JSON.parse(
    JSON.stringify({ ...base, schemaVersion: "1.1.0" }, (k, v) =>
      ["endColumn", "endLine", "role"].includes(k) ? undefined : v,
    ),
  );
  Reflect.deleteProperty(old, "rules");
  Reflect.deleteProperty(old, "technologyVersion");
  expect(
    validateWorkspace({ ...workspace, schemaVersion: "1.1.0", graph: old }).graph.rules,
  ).toEqual(emptyRules());
  expect(old.schemaVersion).toBe("1.1.0");
});
it("rejects duplicate keys in snapshots without interpreting JSON inside source strings", async () => {
  const g = await project({ "src/q.ts": 'const s = \'{"a":1,"a":2}\';' });
  const json = serializeProjectSnapshot(g, true);
  expect(parseAndValidateSnapshotJson(json).sourceContents).toEqual(g.sourceContents);
  expect(() =>
    parseAndValidateSnapshotJson(json.replace('"layers":', '"layers":[],"layers":')),
  ).toThrow(/Duplicate/);
  expect(() => parseRules('{"entries":null,"entr\\u0069es":[]}')).toThrow(/Duplicate/);
});
it("refuses forged dashboard counts and ignores tests as orphan candidates", async () => {
  const g = await project({
    "WidgetTest.java": "public class WidgetTest {}",
    "test.py": "pass",
    "handler_test.go": "package main",
  });
  expect(g.summary.orphanCandidateCount).toBe(0);
  g.summary.languageBreakdown["java"] = 40;
  expect(() => validateGraph(g)).toThrow(/coverage/);
});
