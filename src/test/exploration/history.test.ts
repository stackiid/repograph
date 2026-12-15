import { it, expect } from "vitest";
import {
  emptyNavigation,
  visit,
  pin,
  bookmark,
  removeBookmark,
  restoreNavigation,
} from "../../features/navigation/history";
it("branches history, ignores consecutive repeats and bounds very long sessions", () => {
  let n = visit(visit(emptyNavigation(), "a"), "b");
  expect(visit(n, "b")).toBe(n);
  expect(visit({ ...n, cursor: 0 }, "c").history).toEqual(["a", "c"]);
  for (let i = 0; i < 300; i++) n = visit(n, String(i));
  expect(n.history[0]).toBe("200");
  expect(n.cursor).toBe(99);
});
it("retains removable missing targets but never travels to a deleted file", () => {
  const n = pin(bookmark(visit(visit(emptyNavigation(), "a"), "b"), "b", "Home"), "b");
  expect(bookmark(n, "a", "Home")).toBe(n);
  const r = restoreNavigation(new Set(["a"]), structuredClone(n));
  expect(r.history).toEqual(["a"]);
  expect(r.cursor).toBe(0);
  expect(r.pins).toEqual(["b"]);
  expect(pin(r, "b").pins).toEqual([]);
  const renamed = bookmark(r, "b", "First", "Home");
  expect(renamed.bookmarks).toEqual([{ name: "First", id: "b" }]);
  expect(removeBookmark(renamed, "First").bookmarks).toEqual([]);
  expect(restoreNavigation(new Set(["a"]))).toEqual(emptyNavigation());
});
