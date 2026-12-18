import { expect, it } from "vitest";
import { emptyBook, readBook, type SavedView } from "../../core/persistence/views/schema";
import { restoreView, revise, exportViews } from "../../core/persistence/views/actions";
import { createInitialFilterState } from "../../features/graph-explorer/defaultFilters";
import { project } from "../languages/project";
function view(name = "Components"): SavedView {
  return {
    name,
    notes: "Follow the entry",
    tags: ["UI"],
    updatedAt: "2026-12-11T09:00:00Z",
    filter: { ...createInitialFilterState(), searchQuery: "lang:typescript" },
    layout: "radial",
    selected: "main.ts",
    edge: null,
  };
}
it("reads a new book and migrates annotation-free version one without mutating records", () => {
  const { notes, tags, edge, ...v } = view();
  const old = { version: 1, views: [v] };
  expect(readBook(undefined)).toEqual(emptyBook());
  expect(readBook(old).views).toEqual([{ ...view(), notes: "", tags: [] }]);
  expect(old.version).toBe(1);
  expect([notes, tags[0], edge]).toEqual(["Follow the entry", "UI", null]);
});
it("creates, edits, renames, exports and removes views without including recovery drafts", () => {
  const first = revise(emptyBook(), { kind: "save", view: view() });
  const updated = revise(first, {
    kind: "save",
    view: { ...view("Review"), notes: "new" },
    previous: "Components",
  });
  const latest = revise(updated, { kind: "recover", draft: view("Private draft") });
  const portable = JSON.parse(exportViews("App", latest.views));
  expect(portable.views).toEqual([{ ...view("Review"), notes: "new" }]);
  expect(portable).not.toHaveProperty("draft");
  expect(revise(latest, { kind: "delete", name: "Review" }).views).toHaveLength(0);
  expect(first.views[0].name).toBe("Components");
  expect(() => revise(first, { kind: "save", view: view() })).toThrow(/different/);
});
it("rejects unknown versions, excess annotations, bad depth and conflicting selections", () => {
  for (const v of [
    { name: " " },
    { name: "x".repeat(81) },
    { filter: { ...view().filter, focusDepth: -1 } },
    { edge: "link" },
    { notes: "a".repeat(4097) },
    { tags: ["t", "t"] },
    { tags: ["x".repeat(41)] },
    { sourceContents: {} },
  ])
    expect(() => readBook({ ...emptyBook(), views: [{ ...view(), ...v }] })).toThrow();
  expect(() => readBook({ version: 3, views: [] })).toThrow();
});
it("restores matching IDs and cleans removed file, link, directory, fold, extension and focus references", async () => {
  const graph = await project({ "main.ts": "import './lib'", "lib.ts": "" });
  const v = view();
  const f = {
    ...v.filter,
    focusNodeId: "removed",
    selectedDirectories: ["gone"],
    selectedExtensions: [".ts", ".js"],
    collapsedDirectories: ["gone"],
  };
  expect(restoreView(graph, v)).toMatchObject({
    selected: "main.ts",
    notice: "",
    layout: "radial",
  });
  expect(restoreView(graph, { ...v, selected: null, edge: graph.edges[0].id }).edge).toBe(
    graph.edges[0].id,
  );
  expect(restoreView(graph, { ...v, selected: null, edge: "gone" }).edge).toBeNull();
  const applied = restoreView(graph, { ...v, selected: "lost", filter: f });
  expect(applied.notice).toMatch(/skipped/);
  expect(applied.selected).toBeNull();
  expect(applied.filter).toMatchObject({
    selectedDirectories: [],
    selectedExtensions: [".ts"],
    focusNodeId: null,
    collapsedDirectories: [],
  });
  expect(f.focusNodeId).toBe("removed");
});
