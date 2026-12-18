import { OperationError } from "../diagnostics/operationError";
const DB_NAME = "repograph_local_db",
  STORE = "workspaces";
export const failure = (message: string) =>
  new OperationError(
    "persistence",
    message,
    "Check storage permissions or free space. Export open work before closing this tab.",
  );
export function storageFailure(error: unknown) {
  if (error instanceof OperationError) return error;
  const name = error instanceof Error || error instanceof DOMException ? error.name : "aborted";
  if (name === "QuotaExceededError")
    return failure("Storage quota exceeded. The change was not saved.");
  if (["SecurityError", "InvalidStateError", "NotAllowedError"].includes(name))
    return failure("Browser storage is unavailable or blocked.");
  return failure("Workspace transaction failed (" + name + ").");
}
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(failure("IndexedDB is unavailable."));
    const request = indexedDB.open(DB_NAME, 1);
    let blocked = false;
    request.onblocked = () => {
      blocked = true;
      reject(failure("Close other RepoGraph tabs and retry."));
    };
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE))
        request.result.createObjectStore(STORE, { keyPath: "id" });
    };
    request.onsuccess = () => {
      const db = request.result;
      if (blocked) {
        db.close();
        return;
      }
      db.onversionchange = () => db.close();
      resolve(db);
    };
    request.onerror = () => reject(storageFailure(request.error));
  });
}
// All read/modify/write callbacks stay inside one transaction. Publish only at commit.
export async function transaction<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore, done: (value: T) => void, fail: (error: Error) => void) => void,
): Promise<T> {
  const db = await openDatabase().catch((e) => {
    throw storageFailure(e);
  });
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      let value: T,
        complete = false,
        problem: Error | undefined;
      tx.oncomplete = () =>
        complete ? resolve(value) : reject(failure("Workspace transaction returned no result."));
      tx.onerror = (event) => {
        const target = event.target;
        if (target instanceof IDBRequest && target.error) problem = storageFailure(target.error);
      };
      tx.onabort = () => reject(problem ?? storageFailure(tx.error));
      const abort = (error: Error) => {
        problem = error;
        tx.abort();
      };
      try {
        run(
          tx.objectStore(STORE),
          (result) => {
            value = result;
            complete = true;
          },
          abort,
        );
      } catch (e) {
        abort(storageFailure(e));
      }
    });
  } catch (e) {
    throw e instanceof Error && !(e instanceof DOMException) ? e : storageFailure(e);
  } finally {
    db.close();
  }
}
