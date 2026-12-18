import {
  type AnalysisProgressEvent,
  type DiagnosticItem,
  type ExcludedEntryRecord,
  type ProjectGraph,
} from "../contracts/types";
import { type ExtractedRawFile } from "../archive/zipReader";

export interface AnalyzeVirtualProjectInput {
  parserSession?: import("./incremental/parserSession").ParserSession;
  name: string;
  sourceKind: ProjectGraph["sourceKind"];
  isDemo: boolean;
  sourceOriginLabel: string;
  files: ExtractedRawFile[];
  totalDiscoveredEntries?: number;
  initialExcluded?: ExcludedEntryRecord[];
  initialDiagnostics?: DiagnosticItem[];
  extractionMs?: number;
  options?: Partial<import("../security/exclusions").AnalysisSettings>;
  onProgress?: (event: AnalysisProgressEvent) => void;
  signal?: AbortSignal;
}
