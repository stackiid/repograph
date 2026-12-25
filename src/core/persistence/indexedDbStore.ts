import { commitWorkspace } from "./workspaceCommit";
import { profileKey } from "../profiles/storage";
import { sample } from "../performance/session";
import {
  REPOGRAPH_SCHEMA_VERSION,
  type ProjectGraph,
  type SavedWorkspaceRecord,
} from "../contracts/types";
import { validateWorkspace } from "../contracts/validateGraph";
import { snapshotPayload } from "../export/snapshot";

import { transaction, failure } from "./database";
import { loadCatalog, damageMessage } from "./catalog";
import { viewKey } from "./views/schema";
export const PREFERENCES_STORAGE_KEY = "repograph_preferences_v1";
export async function saveWorkspaceLocally(
  graph: ProjectGraph,
  includeSourceText: boolean,
  navigation?: SavedWorkspaceRecord["navigation"],
  expectedSavedAt: string | null = null,
): Promise<SavedWorkspaceRecord> {
  const started = performance.now();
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
    includesSourceText: includeSourceText && Object.keys(payload.sourceContents).length > 0,
    estimatedBytes: new Blob([JSON.stringify(payload), JSON.stringify(navigation) ?? ""]).size,
    ...(navigation ? { navigation } : {}),
    graph: payload,
  });
  const saved = await commitWorkspace(record, expectedSavedAt);
  sample(graph.summary.timings, "saveMs", performance.now() - started);
  return saved;
}

export async function listSavedWorkspaces(
  onWarning?: (message: string) => void,
): Promise<SavedWorkspaceRecord[]> {
  const { items, damaged } = await loadCatalog();
  if (damaged.length) {
    const message = damageMessage(damaged.length);
    if (!onWarning) throw failure(message);
    onWarning(message);
  }
  return items;
}
export async function deleteSavedWorkspace(id: string): Promise<void> {
  await transaction<void>("readwrite", (store, done) => {
    store.delete(id);
    store.delete(viewKey(id));
    done();
  });
}
export async function clearAllLocalRepoGraphData(): Promise<void> {
  await transaction<void>("readwrite", (store, done) => {
    store.clear();
    done();
  });
  try {
    localStorage.removeItem(profileKey);
    localStorage.removeItem("repograph_optional_v1");
    localStorage.removeItem(PREFERENCES_STORAGE_KEY);
  } catch {
    throw failure("Workspaces cleared. Browser preferences could not be removed.");
  }
}
