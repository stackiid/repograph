import type { LanguageId, NodeCategory, AnalysisStatus } from "./classification";
import type { SymbolDefinition } from "./symbols";

export interface NodeMetrics {
  fanIn: number;
  fanOut: number;
  instability: number;
  depthFromEntry: number | null;
  centralityScore: number;
  isEntryCandidate: boolean;
  isOrphanCandidate: boolean;
  inCycle: boolean;
  relatedTestIds: string[];
}

export interface FolderRecord {
  id: string;
  directory: string;
  files: FileNode[];
}

export interface BranchProfile {
  decisions: number;
  nesting: number;
  lines: number[];
}
export interface FileNode {
  technologies?: import("./technologies").TechnologyFinding[];
  branches?: BranchProfile;
  id: string;
  path: string;
  name: string;
  extension: string;
  directory: string;
  language: LanguageId;
  category: NodeCategory;
  sizeBytes: number;
  lineCount: number;
  analysisStatus: AnalysisStatus;
  symbols: SymbolDefinition[];
  frameworks?: import("./frameworks").FrameworkFinding[];
  routesDetected: string[];
  metrics: NodeMetrics;
}

export interface ExcludedEntryRecord {
  path: string;
  reason:
    | "ignored-directory"
    | "ignored-pattern"
    | "binary-file"
    | "file-too-large"
    | "file-limit-reached"
    | "unsafe-path";
  detail: string;
}
