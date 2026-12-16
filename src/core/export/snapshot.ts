import { rejectDuplicateKeys } from "../contracts/jsonKeys";
import { MAX_SNAPSHOT_BYTES, validateGraph } from "../contracts/validateGraph";
import type { ProjectGraph } from "../contracts/types";
import { OperationError } from "../diagnostics/operationError";

export function snapshotPayload(graph: ProjectGraph, includeSource = false): ProjectGraph {
  validateGraph(graph);
  if (includeSource) return graph;
  return {
    ...graph,
    sourceContents: {},
    edges: graph.edges.map((edge) => ({
      ...edge,
      evidence: edge.evidence.map((item) => ({ ...item, codeSnippet: "" })),
    })),
    unresolvedImports: graph.unresolvedImports.map((item) => ({ ...item, codeSnippet: "" })),
  };
}
export function serializeProjectSnapshot(
  graph: ProjectGraph,
  includeSourceContents = false,
): string {
  const json = JSON.stringify(snapshotPayload(graph, includeSourceContents), null, 2);
  if (new Blob([json]).size > MAX_SNAPSHOT_BYTES)
    throw new OperationError(
      "export",
      "Snapshot exceeds 64 MiB.",
      "Exclude source or import a smaller project.",
    );
  return json;
}
export function parseAndValidateSnapshotJson(rawJson: string): ProjectGraph {
  return readSnapshot(rawJson).graph;
}
export function readSnapshot(rawJson: string) {
  if (rawJson.length > MAX_SNAPSHOT_BYTES || new Blob([rawJson]).size > MAX_SNAPSHOT_BYTES)
    throw new OperationError("snapshot", "Snapshot exceeds 64 MiB.", "Import a smaller export.");
  let value: unknown;
  try {
    value = JSON.parse(rawJson);
  } catch {
    throw new OperationError(
      "snapshot",
      "Invalid JSON snapshot.",
      "Choose a RepoGraph snapshot file.",
    );
  }
  rejectDuplicateKeys(rawJson);
  const graph: ProjectGraph = { ...validateGraph(value), sourceKind: "snapshot-import" };
  const version =
    typeof value === "object" && value && "schemaVersion" in value
      ? String(value.schemaVersion)
      : graph.schemaVersion;
  return { graph, version };
}
