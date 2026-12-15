import { it, expect } from "vitest";
import { project } from "../languages/project";
import { entryPoints } from "../../core/architecture/entries";
import { connections, cohesion, instability } from "../../core/architecture/coupling";
import { degreeCentrality } from "../../core/architecture/centrality";
import { dependencyDepth } from "../../core/architecture/depth";
import { unusedCandidates } from "../../core/architecture/candidates";
import { enrichGraphMetrics } from "../../core/graph/metricsEngine";
it("distinguishes observed exports from possible external or dynamically loaded candidates", async () => {
  const g = await project({
    "main.ts": "import {used} from './utils';used();import(name)",
    "utils.ts": "export function used(){}; export function published(){}",
    "plugin.ts": "export function register(){}",
    "spec.test.ts": "export function test(){}",
    "bad.ts": "const =",
  });
  expect(
    unusedCandidates(g)
      .map((x) => x.name)
      .sort(),
  ).toEqual(["plugin.ts", "published", "register"]);
  const nodes = enrichGraphMetrics(g.nodes, g.edges, new Set(), ["plugin.ts"]);
  expect(unusedCandidates({ ...g, nodes }).map((x) => x.name)).not.toContain("register");
  expect(unusedCandidates({ ...g, references: undefined }).map((x) => x.name)).toEqual([
    "plugin.ts",
  ]);
  expect(() => entryPoints(nodes, ["missing.ts"])).toThrow(/analyzed/);
});
it("keeps literal routes as roots and records the automatic-root false negative", async () => {
  const g = await project({
    "routes.tsx": "import {Route} from 'react-router-dom';const r=<Route path='/x'/>",
    "unused/main.ts": "export function unused(){}",
  });
  expect(unusedCandidates(g)).toEqual([]);
  expect(g.nodes.every((n) => n.metrics.isEntryCandidate)).toBe(true);
});
const fixture = () =>
  project({
    "app/main.ts": "import './a';import './b';import './bad'",
    "app/a.ts": "import './b'",
    "app/b.ts": "import './a';import '../other/main'",
    "other/main.ts": "import '../app/b'",
    "solo/x.ts": "import './x'",
  });
it("uses shortest forward hops across multiple entries and cycles, ignoring missing and disconnected paths", async () => {
  const g = await fixture();
  const { outgoing } = connections(g.nodes, g.edges);
  const result = dependencyDepth(entryPoints(g.nodes, null), outgoing);
  expect(result.path("app/b.ts")).toEqual(["app/main.ts", "app/b.ts"]);
  expect(result.path("solo/x.ts")).toEqual([]);
  expect(result.distance.size).toBe(4);
  expect(dependencyDepth(new Set(["other/main.ts"]), outgoing).distance.get("app/a.ts")).toBe(2);
  expect(g.nodes.find((n) => n.id === "solo/x.ts")?.metrics.depthFromEntry).toBeNull();
});
it("uses actual internal and crossing edges for cohesion and distinct neighbors for coupling", async () => {
  const g = await fixture(),
    c = connections(g.nodes, [...g.edges, ...g.edges]);
  expect(cohesion(c.folders.get("app")!)).toBe(4 / 6);
  expect(cohesion(c.folders.get("other")!)).toBe(0);
  expect(cohesion(c.folders.get("solo")!)).toBeNull();
  expect(c.folders.get("app")?.internal.every((id) => g.edges.some((e) => e.id === id))).toBe(true);
  expect(instability(1, 2)).toBe(0.67);
  expect(instability(0, 0)).toBe(0);
  expect(g.nodes.find((n) => n.id === "app/b.ts")?.metrics).toMatchObject({
    fanIn: 3,
    fanOut: 2,
    instability: 0.4,
  });
});
it("normalizes degree against the full inventory, counting reverse edges and excluding self-loops", async () => {
  const g = await fixture();
  expect(g.nodes.find((n) => n.id === "app/b.ts")?.metrics.centralityScore).toBe(5 / 8);
  expect(g.nodes.find((n) => n.id === "solo/x.ts")?.metrics.centralityScore).toBe(0);
  expect(degreeCentrality(0, 0, 1)).toBe(0);
  expect(degreeCentrality(1, 1, 2)).toBe(1);
});
