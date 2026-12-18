import type { SavedWorkspaceRecord } from "../contracts/types";
import { validateWorkspace } from "../contracts/validateGraph";
import { record } from "../contracts/guards";
import { isViewKey, readBook, type ViewBook } from "./views/schema";
import { transaction } from "./database";

export interface Catalog {
  items: SavedWorkspaceRecord[];
  books: Map<string, ViewBook>;
  damaged: IDBValidKey[];
}
export const emptyCatalog = (): Catalog => ({ items: [], books: new Map(), damaged: [] });
export function readCatalog(rows: unknown[], keys: IDBValidKey[]) {
  const result = emptyCatalog();
  rows.forEach((raw, index) => {
    const key = keys[index];
    try {
      if (isViewKey(key)) {
        if (!record(raw) || !record(raw.book)) throw new Error("Broken views");
        result.books.set(key[1], readBook(raw.book));
      } else {
        const item = validateWorkspace(raw);
        if (item.id !== key) throw new Error("Workspace ID mismatch");
        result.items.push(item);
      }
    } catch {
      result.damaged.push(key);
    }
  });
  result.items.sort((a, b) => Date.parse(b.savedAt) - Date.parse(a.savedAt));
  return result;
}
export async function loadCatalog() {
  const { rows, keys } = await transaction<{ rows: unknown[]; keys: IDBValidKey[] }>(
    "readonly",
    (store, done) => {
      const all = store.getAll(),
        ids = store.getAllKeys();
      ids.onsuccess = () => done({ rows: all.result, keys: ids.result });
    },
  );
  return readCatalog(rows, keys);
}
export function damageMessage(count: number) {
  return count
    ? count + " saved record(s) could not be validated. Review damaged data in Limits and privacy."
    : "";
}
