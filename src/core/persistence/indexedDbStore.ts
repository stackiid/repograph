import {
  REPOGRAPH_SCHEMA_VERSION,
  type ProjectGraph,
  type SavedWorkspaceRecord,
} from "../contracts/types";
import { validateWorkspace } from "../contracts/validateGraph";
import { snapshotPayload } from "../export/snapshot";
import { OperationError } from "../diagnostics/operationError";

const DB_NAME = "repograph_local_db";
const STORE = "workspaces";
export const PREFERENCES_STORAGE_KEY = "repograph_preferences_v1";
const failure = (message: string) =>
  new OperationError(
    "persistence",
    message,
    "Check browser storage access and available space. You can export the current graph before closing it.",
  );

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
    request.onerror = () => reject(failure("Unable to open saved workspaces."));
  });
}

async function transact<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDatabase();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = operation(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = tx.onerror = () =>
        reject(failure(`Workspace transaction failed (${tx.error?.name ?? "aborted"}).`));
    });
  } finally {
    db.close();
  }
}

export async function saveWorkspaceLocally(
  graph: ProjectGraph,
  includeSourceText: boolean,
  navigation?: SavedWorkspaceRecord["navigation"],
): Promise<SavedWorkspaceRecord> {
  const payload = snapshotPayload(graph, includeSourceText);
  const record = validateWorkspace({
    schemaVersion: REPOGRAPH_SCHEMA_VERSION,
    id: graph.id,
    name: graph.name,
    isDemo: graph.isDemo,
    sourceOriginLabel: graph.sourceOriginLabel,
    savedAt: new Date().toISOString(),
    nodeCount: graph.nodes.length,
    edgeCount: graph.edges.length,
    includesSourceText: includeSourceText,
    estimatedBytes: new Blob([JSON.stringify(payload), JSON.stringify(navigation) ?? ""]).size,
    ...(navigation ? { navigation } : {}),
    graph: payload,
  });
  await transact("readwrite", (store) => store.put(record));
  return record;
}

export async function listSavedWorkspaces(
  onWarning?: (message: string) => void,
): Promise<SavedWorkspaceRecord[]> {
  const rows: unknown[] = await transact("readonly", (store) => store.getAll());
  const valid: SavedWorkspaceRecord[] = [];
  let damaged = 0;
  for (const row of rows) {
    try {
      valid.push(validateWorkspace(row));
    } catch {
      damaged++;
    }
  }
  if (damaged) {
    const error = failure(
      `${damaged} saved workspace record(s) could not be validated. Reimport their original snapshots or ZIP files.`,
    );
    if (!onWarning) throw error;
    onWarning(error.message);
  }
  return valid.sort((a, b) => b.savedAt.localeCompare(a.savedAt));
}
export async function deleteSavedWorkspace(id: string): Promise<void> {
  await transact("readwrite", (store) => store.delete(id));
}
export async function clearAllLocalRepoGraphData(): Promise<void> {
  await transact("readwrite", (store) => store.clear());
  try {
    localStorage.removeItem(PREFERENCES_STORAGE_KEY);
  } catch {
    throw failure("Workspaces cleared. Browser preferences could not be removed.");
  }
}
