import { it, expect } from "vitest";
import { project } from "../languages/project";
import { createInitialFilterState } from "../../features/graph-explorer/defaultFilters";
import { filterProjectGraphView as filter } from "../../core/graph/filterProjectGraphView";
import { groupIndex } from "../../core/graph/grouping";
it("accounts for nested folds, loops, parallel boundary contributors and complete expansion", async () => {
  const g = await project({
    "lib/a.ts": "import '../other/d';import './sub/b'",
    "lib/sub/b.ts": "import '../../other/d'",
    "other/d.ts": "import '../lib/a'",
    "x.ts": "",
  });
  for (const name of ["lib/a.ts", "x.ts"])
    g.edges.push({ ...g.edges[0], id: name, source: name, target: name });
  const snap = structuredClone(g),
    base = createInitialFilterState(),
    child = { ...base, collapsedDirectories: ["lib/sub"] };
  const v = filter(g, { ...base, collapsedDirectories: ["lib/sub", "lib", "other"] });
  expect(v.groups.size).toBe(2);
  expect(v.groups.get("[dir]:lib")!.internal).toHaveLength(2);
  expect(v.groups.get("[dir]:lib")!.members).toHaveLength(2);
  expect(v.edges).toHaveLength(3);
  expect([...v.contributors.values()].map((v) => v.length).sort()).toEqual([1, 2]);
  const ids = [
    ...v.edges.flatMap((e) => v.contributors.get(e.id) ?? [e]),
    ...[...v.groups.values()].flatMap((g) => g.internal),
  ].map((e) => e.id);
  expect(ids.sort()).toEqual(g.edges.map((e) => e.id).sort());
  expect(filter(g, child).groups.has("[dir]:lib/sub")).toBe(true);
  expect(filter(g, base).edges).toEqual(g.edges);
  expect(g).toEqual(snap);
});
it("assigns nearest package roots and feature directories from complete metadata", async () => {
  const g = await project({
    "package.json": "{}",
    "ui/package.json": "{}",
    "ui/features/a/lib/t.ts": "",
    "x.ts": "",
  });
  expect(groupIndex(g.nodes, "package").counts.get("ui")).toBe(2);
  expect(groupIndex(g.nodes, "package").counts.get(".")).toBe(2);
  expect(groupIndex(g.nodes, "feature").counts.get("ui/features/a")).toBe(1);
});
