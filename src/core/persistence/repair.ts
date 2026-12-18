import { transaction } from "./database";
import { readCatalog } from "./catalog";
import { isViewKey, viewKey } from "./views/schema";

export function removeDamaged(key: IDBValidKey) {
  return transaction<void>("readwrite", (store, done, abort) => {
    const row = store.get(key);
    row.onsuccess = () => {
      if (row.result === undefined || !readCatalog([row.result], [key]).damaged.length) {
        abort(new Error("The record changed. Refresh before removing it."));
        return;
      }
      store.delete(key);
      if (typeof key === "string") store.delete(viewKey(key));
      done();
    };
  });
}
export function damagedLabel(key: IDBValidKey, index: number) {
  if (isViewKey(key)) return "View record for " + key[1].slice(0, 90);
  return typeof key === "string" ? "Workspace " + key.slice(0, 90) : "Record " + (index + 1);
}
export async function estimateStorage() {
  try {
    const data = await navigator.storage?.estimate?.();
    if (
      data &&
      typeof data.usage === "number" &&
      typeof data.quota === "number" &&
      data.quota > 0 &&
      data.usage >= 0 &&
      Number.isFinite(data.usage + data.quota)
    )
      return { used: data.usage, limit: data.quota };
  } catch {
    return null;
  }
  return null;
}
