import type { SavedWorkspaceRecord } from "../contracts/project";
import { record } from "../contracts/guards";
import { OperationError } from "../diagnostics/operationError";
import { storageFailure, transaction } from "./database";

// Check the same row that will be replaced, under a single IndexedDB write lock.
// A first save expects an absent key, even when the dashboard is still loading.
export function commitWorkspace(next: SavedWorkspaceRecord, expected: string | null) {
  return transaction<SavedWorkspaceRecord>("readwrite", (store, done, abort) => {
    const read = expected === null ? store.getKey(next.id) : store.get(next.id);
    read.onsuccess = () => {
      const current: unknown = read.result;
      const matches =
        expected === null ? current === undefined : record(current) && current.savedAt === expected;
      if (!matches) {
        abort(
          new OperationError(
            "persistence",
            "This project changed in another tab or was removed. Your changes were not saved.",
            "Export your open work, then reload to review the latest saved projects.",
          ),
        );
        return;
      }
      try {
        const saved =
          expected !== null && Date.parse(next.savedAt) <= Date.parse(expected)
            ? { ...next, savedAt: new Date(Date.parse(expected) + 1).toISOString() }
            : next;
        store.put(saved);
        done(saved);
      } catch (error) {
        abort(storageFailure(error));
      }
    };
  });
}
