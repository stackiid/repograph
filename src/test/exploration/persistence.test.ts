import { it, expect } from "vitest";
import { project } from "../languages/project";
import { validateWorkspace } from "../../core/contracts/validateGraph";
import { emptyNavigation, restoreNavigation } from "../../features/navigation/history";
it("validates old workspaces, rejects invalid navigation and treats missing targets as removable only", async () => {
  const graph = await project({ "main.ts": "export const ok=true" });
  const record = {
    graph,
    id: graph.id,
    schemaVersion: graph.schemaVersion,
    name: graph.name,
    isDemo: graph.isDemo,
    sourceOriginLabel: graph.sourceOriginLabel,
    savedAt: graph.analyzedAt,
    nodeCount: 1,
    edgeCount: 0,
    includesSourceText: true,
    estimatedBytes: 1,
  };
  expect(validateWorkspace(record).navigation).toBeUndefined();
  const navigation = {
    ...emptyNavigation(),
    history: ["gone.ts", "main.ts", "gone.ts"],
    cursor: 2,
    pins: ["gone.ts"],
    bookmarks: [{ id: "gone.ts", name: "Return" }],
  };
  const copy = validateWorkspace(JSON.parse(JSON.stringify({ ...record, navigation })));
  const safe = restoreNavigation(new Set(["main.ts"]), copy.navigation);
  expect(safe.history).toEqual(["main.ts"]);
  expect(safe.cursor).toBe(0);
  expect(safe.bookmarks[0].id).toBe("gone.ts");
  expect(restoreNavigation(new Set(), copy.navigation).history).toEqual([]);
  for (const invalid of [
    { pins: ["../bad"] },
    { cursor: -1 },
    { history: Array(101).fill("main.ts") },
    { bookmarks: [{ id: "main.ts", name: "x".repeat(81) }] },
    { unexpected: true },
  ]) {
    expect(() =>
      validateWorkspace({ ...record, navigation: { ...navigation, ...invalid } }),
    ).toThrow();
  }
  expect(JSON.stringify(copy.graph)).not.toContain('"navigation":');
});
