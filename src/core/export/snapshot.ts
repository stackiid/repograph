import { parseSnapshotObject, encodeSnapshot } from "./json";
import { validateGraph } from "../contracts/validateGraph";
import type { ProjectGraph } from "../contracts/types";
import { validateRetainedSource } from "./sourceValidation";

export function snapshotPayload(graph: ProjectGraph, includeSource = false): ProjectGraph {
  validateGraph(graph);
  if (includeSource === true) return graph;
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
  const payload = snapshotPayload(graph, includeSourceContents);
  if (includeSourceContents) validateRetainedSource(payload);
  return encodeSnapshot(payload);
}
export function parseAndValidateSnapshotJson(rawJson: string): ProjectGraph {
  return readSnapshot(rawJson).graph;
}
export function readSnapshot(rawJson: string) {
  const value = parseSnapshotObject(rawJson);
  const graph: ProjectGraph = { ...validateGraph(value), sourceKind: "snapshot-import" };
  validateRetainedSource(graph);
  const version =
    typeof value === "object" && value && "schemaVersion" in value
      ? String(value.schemaVersion)
      : graph.schemaVersion;
  return { graph, version };
}
