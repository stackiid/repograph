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

export interface ArchiveMetadata {
  name: string;
  sourceKind: ProjectGraph["sourceKind"];
  sourceOriginLabel: string;
  isDemo?: boolean;
}
export type ArchiveData = Blob | ArrayBuffer | Uint8Array;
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
  sourceKind: oneOf("zip-upload", "github-archive", "snapshot-import", "demo-fixture"),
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
    (v.archive instanceof Blob ||
      v.archive instanceof Uint8Array ||
      v.archive instanceof ArrayBuffer) &&
    optional(flag)(v.incremental) &&
    metadata(v.meta) &&
    validSettings(v.options)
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
