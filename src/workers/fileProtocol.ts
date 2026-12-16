import type { ProjectGraph, RelationshipEdge } from "../core/contracts/types";
import { MAX_SNAPSHOT_BYTES, validateGraph, validEdge } from "../core/contracts/validateGraph";
import { record, list } from "../core/contracts/guards";
import { generateArchitectureMarkdownReport } from "../core/export/markdown";
import { serializeProjectSnapshot } from "../core/export/snapshot";
import { generateEdgesCsv } from "../core/export/csv";
import { bundleMime, createBundle } from "../core/export/bundle/create";
import { validateRetainedSource } from "../core/export/sourceValidation";
import { openSnapshotFile } from "../core/export/bundle/open";
export const outputTypes = {
  json: "application/json",
  bundle: bundleMime,
  markdown: "text/markdown",
  csv: "text/csv",
} as const;
export type OutputFormat = keyof typeof outputTypes;
export type FileTask =
  | { kind: "open"; file: File }
  | { kind: "json" | "bundle"; graph: ProjectGraph; includeSource: boolean }
  | { kind: "markdown"; graph: ProjectGraph }
  | { kind: "csv"; edges: RelationshipEdge[] };
export type FileResult = ProjectGraph | Blob;
export type Message = { version: 1; task: FileTask };
export type Reply = { version: 1; error: string } | { version: 1; result: FileResult };
const validEdges = list(validEdge);
export async function processFile(input: unknown, signal?: AbortSignal): Promise<FileResult> {
  if (!record(input) || input.version !== 1 || !record(input.task))
    throw new Error("Unsupported file operation.");
  const task = input.task;
  if (task.kind === "open" && task.file instanceof File)
    return (await openSnapshotFile(task.file, signal)).graph;
  if (task.kind === "csv" && validEdges(task.edges))
    return new Blob([generateEdgesCsv(task.edges)], { type: outputTypes.csv });
  if (task.kind === "markdown")
    return new Blob([generateArchitectureMarkdownReport(validateGraph(task.graph))], {
      type: outputTypes.markdown,
    });
  if ((task.kind === "json" || task.kind === "bundle") && typeof task.includeSource === "boolean") {
    const g = validateGraph(task.graph);
    return task.kind === "bundle"
      ? createBundle(g, task.includeSource)
      : new Blob([serializeProjectSnapshot(g, task.includeSource)], { type: outputTypes.json });
  }
  throw new Error("Malformed file request.");
}
export function readFileReply(task: FileTask, data: unknown): FileResult {
  if (record(data) && data.version === 1) {
    if (typeof data.error === "string") throw new Error(data.error);
    if (task.kind === "open") {
      const graph = validateGraph(data.result);
      validateRetainedSource(graph);
      return graph;
    }
    const blob = data.result;
    if (
      blob instanceof Blob &&
      blob.size > 0 &&
      blob.size <= MAX_SNAPSHOT_BYTES &&
      blob.type === outputTypes[task.kind]
    )
      return blob;
  }
  throw new Error("Invalid file worker response. Please retry.");
}
