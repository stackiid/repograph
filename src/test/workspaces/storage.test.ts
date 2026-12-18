import { it, expect } from "vitest";
import { project } from "../languages/project";
import { viewKey, emptyBook } from "../../core/persistence/views/schema";
import { readCatalog, damageMessage } from "../../core/persistence/catalog";
import { storageFailure } from "../../core/persistence/database";
import { estimateStorage } from "../../core/persistence/repair";
it("isolates damaged project and view rows and orders recent workspaces by time", async () => {
  const graph = await project({ "a.ts": "let a=1" });
  const row = {
    graph,
    id: graph.id,
    schemaVersion: graph.schemaVersion,
    name: graph.name,
    isDemo: false,
    sourceOriginLabel: "test",
    savedAt: graph.analyzedAt,
    nodeCount: 1,
    edgeCount: 0,
    estimatedBytes: 42,
    includesSourceText: true,
  };
  const first = {
    ...row,
    id: "old",
    savedAt: "2000-01-01T00:00:00Z",
    graph: { ...graph, id: "old" },
  };
  const data = readCatalog(
    [first, { id: "bad" }, row, { book: emptyBook() }, { book: { version: 20 } }],
    ["old", "bad", row.id, viewKey(row.id), viewKey("old")],
  );
  expect(data.items.map((r) => r.id)).toEqual([row.id, "old"]);
  expect(data.damaged).toEqual(["bad", viewKey("old")]);
  expect(data.books.get(row.id)).toEqual(emptyBook());
  expect(damageMessage(data.damaged.length)).toContain("2 saved");
});
it("explains quota and denied access, with a safe response for missing estimates", async () => {
  expect(storageFailure(new DOMException("", "QuotaExceededError")).message).toMatch(/quota/);
  expect(storageFailure(new DOMException("", "SecurityError")).message).toMatch(/blocked/);
  expect(await estimateStorage()).toBeNull();
});
