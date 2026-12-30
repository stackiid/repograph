import type { ArchiveExtractionOutput } from "../core/archive/zipReader";
import { sourceCeiling } from "../core/archive/inventory";
import { normalizeRepoPath } from "../core/archive/pathUtils";
import type { ReuseStats } from "../core/analysis/incremental/parserSession";
import {
  count,
  fields,
  flag,
  number,
  oneOf,
  optional,
  record,
  text,
} from "../core/contracts/guards";
import { validSettings, type AnalysisSettings } from "../core/security/exclusions";
import { validateGraph } from "../core/contracts/validateGraph";
import type { AnalysisProgressEvent, ProjectGraph } from "../core/contracts/types";
import {
  OperationError,
  isOperationStage,
  type OperationStage,
} from "../core/diagnostics/operationError";

export const archiveReadFailure = "Archive is unreadable in this worker.";
// A disk-launched worker may receive a Blob but be unable to dereference it.
// Probe only on failure and never copy the full archive here.
export async function workerCannotRead(input: unknown) {
  if (!(input instanceof Blob) || !input.size) return false;
  try {
    await input.slice(0, 1).arrayBuffer();
    return false;
  } catch {
    return true;
  }
}

export interface ArchiveMetadata {
  name: string;
  sourceKind: ProjectGraph["sourceKind"];
  sourceOriginLabel: string;
  isDemo?: boolean;
}
export type FolderData = { inventory: ArchiveExtractionOutput; readingMs: number };
export type ArchiveData = Blob | ArrayBuffer | Uint8Array | FolderData;
export function folderData(data: ArchiveData): data is FolderData {
  return "inventory" in data;
}
function validFolder(data: unknown, options: AnalysisSettings): data is FolderData {
  if (
    !record(data) ||
    !number(data.readingMs) ||
    !record(data.inventory) ||
    Object.keys(data).some((k) => k !== "inventory" && k !== "readingMs")
  )
    return false;
  const { files, excludedEntries, diagnostics, totalDiscoveredEntries, strippedRootFolder } =
    data.inventory;
  if (
    data.readingMs < 0 ||
    Object.keys(data.inventory).some(
      (k) =>
        ![
          "files",
          "excludedEntries",
          "diagnostics",
          "totalDiscoveredEntries",
          "strippedRootFolder",
        ].includes(k),
    ) ||
    strippedRootFolder !== null ||
    !count(totalDiscoveredEntries) ||
    totalDiscoveredEntries > 20000 ||
    !Array.isArray(files) ||
    !files.length ||
    files.length > Math.min(10000, options.maxFileCount) ||
    !Array.isArray(excludedEntries) ||
    excludedEntries.length > 20000 ||
    !Array.isArray(diagnostics) ||
    diagnostics.length > 1
  )
    return false;
  let remaining = sourceCeiling(options);
  const names = new Set<string>();
  for (const item of files) {
    if (
      !record(item) ||
      Object.keys(item).some(
        (k) => !["content", "sizeBytes", "path", "skippedContentReason"].includes(k),
      ) ||
      !text(item.path) ||
      !normalizeRepoPath(item.path).safe ||
      item.path.split("/").includes(".git") ||
      !count(item.sizeBytes) ||
      !item.path ||
      normalizeRepoPath(item.path).normalized !== item.path ||
      names.has(item.path)
    )
      return false;
    names.add(item.path);
    if (item.content === null) {
      if (
        item.skippedContentReason !== "file-too-large" ||
        item.sizeBytes <= Math.min(options.maxSingleFileBytes, 8388608)
      )
        return false;
    } else if (
      !text(item.content) ||
      item.content.length > item.sizeBytes ||
      item.sizeBytes > Math.min(options.maxSingleFileBytes, 8388608) ||
      (remaining -= item.sizeBytes) < 0
    )
      return false;
  }
  return (
    totalDiscoveredEntries ===
      files.length + excludedEntries.filter((e) => e?.reason !== "file-too-large").length &&
    excludedEntries.every(
      (e) =>
        record(e) &&
        text(e.path) &&
        normalizeRepoPath(e.path).safe &&
        ["file-too-large", "ignored-directory", "file-limit-reached", "binary-file"].includes(
          String(e.reason),
        ) &&
        text(e.detail),
    ) &&
    diagnostics.every(
      (d) =>
        record(d) &&
        d.id === "partial-folder" &&
        d.stage === "archive" &&
        d.severity === "warning" &&
        text(d.message),
    )
  );
}
export interface AnalysisRequest {
  version: 1;
  incremental?: boolean;
  archive: ArchiveData;
  meta: ArchiveMetadata;
  options: AnalysisSettings;
}
export type AnalysisReply =
  | { version: 1; kind: "progress"; event: AnalysisProgressEvent }
  | {
      version: 1;
      kind: "complete";
      graph: ProjectGraph;
      masked?: boolean;
      reuse?: ReuseStats;
      constructionMs?: number;
    }
  | { version: 1; kind: "error"; stage: OperationStage; message: string; recovery: string };

const validStats = fields<ReuseStats>({ reused: count, parsed: count, reason: text });
const metadata = fields<ArchiveMetadata>({
  name: text,
  sourceKind: oneOf(
    "local-folder",
    "zip-upload",
    "github-archive",
    "snapshot-import",
    "demo-fixture",
  ),
  sourceOriginLabel: text,
  isDemo: optional(flag),
});
const progress = fields<AnalysisProgressEvent>({
  stage: oneOf(
    "reading-archive",
    "filtering-files",
    "parsing-source",
    "resolving-imports",
    "computing-metrics",
    "ready",
  ),
  message: text,
  completed: optional(number),
  total: optional(number),
});
export function isAnalysisRequest(v: unknown): v is AnalysisRequest {
  return (
    record(v) &&
    v.version === 1 &&
    optional(flag)(v.incremental) &&
    metadata(v.meta) &&
    validSettings(v.options) &&
    (v.meta.sourceKind === "local-folder"
      ? validFolder(v.archive, v.options)
      : v.archive instanceof Blob ||
        v.archive instanceof Uint8Array ||
        v.archive instanceof ArrayBuffer)
  );
}
export function readReply(v: unknown): AnalysisReply {
  if (record(v) && v.version === 1) {
    if (v.kind === "progress" && progress(v.event))
      return { version: 1, kind: "progress", event: v.event };
    if (
      v.kind === "complete" &&
      (v.masked === undefined || typeof v.masked === "boolean") &&
      optional(validStats)(v.reuse) &&
      optional(number)(v.constructionMs)
    )
      return {
        version: 1,
        kind: "complete",
        graph: validateGraph(v.graph),
        ...(v.masked === true ? { masked: true } : {}),
        ...(v.constructionMs !== undefined ? { constructionMs: v.constructionMs } : {}),
        ...(v.reuse ? { reuse: v.reuse } : {}),
      };
    if (v.kind === "error" && isOperationStage(v.stage) && text(v.message) && text(v.recovery))
      return {
        version: 1,
        kind: "error",
        stage: v.stage,
        message: v.message,
        recovery: v.recovery,
      };
  }
  throw new OperationError(
    "worker",
    "Invalid analysis worker response.",
    "Retry with the local analyzer.",
  );
}
