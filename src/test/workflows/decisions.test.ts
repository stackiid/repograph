import { it, expect } from "vitest";
import { emptyBook, readBook, type SavedView } from "../../core/persistence/views/schema";
import { revise, exportViews } from "../../core/persistence/views/actions";
import { findEntries, type Decision } from "../../core/decisions/records";
import { exportEntry } from "../../core/decisions/markdown";
import { createInitialFilterState } from "../../features/graph-explorer/defaultFilters";
const updatedAt = "2026-12-13T00:00:00Z";
const entry: Decision = {
  id: "entry-2",
  kind: "Decision",
  title: "Caching",
  module: "src/main.ts",
  view: "Initial",
  body: "## Reason\nPrivate rationale <script> ![x](https://invalid.test)",
  updatedAt,
};
const view: SavedView = {
  name: "Initial",
  notes: "",
  tags: [],
  updatedAt,
  filter: createInitialFilterState(),
  layout: "tree",
  selected: null,
  edge: null,
};
it("keeps decisions linked through view edits and unlinks on removal without leaking into view export", () => {
  const base = revise(emptyBook(), { kind: "save", view });
  const book = revise(base, { kind: "record", entry, editing: false });
  expect(book.revision).toBe(2);
  expect(exportViews("Example", book.views)).not.toContain("Private rationale");
  const renamed = revise(book, {
    kind: "save",
    view: { ...view, name: "After" },
    previous: "Initial",
  });
  expect(renamed.journal?.items[0].view).toBe("After");
  expect(book.journal?.items[0].view).toBe("Initial");
  const unlinked = revise(renamed, { kind: "delete", name: "After" });
  expect(unlinked.journal?.items[0].view).toBeNull();
  const edited = revise(unlinked, {
    kind: "record",
    entry: { ...entry, kind: "Note", module: null, view: null },
    editing: true,
  });
  expect(findEntries(edited.journal?.items ?? [], "rationale")).toHaveLength(1);
  expect(revise(edited, { kind: "remove-record", id: entry.id }).journal?.items).toEqual([]);
});
it("validates versions, linked views, relative paths, limits and escapes Markdown metadata", () => {
  for (const patch of [
    { module: "../x" },
    { body: " " },
    { body: "a".repeat(16385) },
    { kind: "html" },
  ])
    expect(() =>
      readBook({
        ...emptyBook(),
        journal: { version: 1, items: [{ ...entry, view: null, ...patch }] },
      }),
    ).toThrow();
  expect(() => readBook({ ...emptyBook(), journal: { version: 2, items: [] } })).toThrow();
  expect(() => revise(emptyBook(), { kind: "record", entry, editing: false })).toThrow(
    /Linked view/,
  );
  expect(exportEntry(entry)).toContain("## Reason");
  expect(exportEntry(entry)).not.toMatch(/<script>|https:\/\/|!\[/);
});
