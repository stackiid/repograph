export interface DiagnosticItem {
  id: string;
  severity: "info" | "warning" | "error";
  stage: import("../diagnostics/operationError").OperationStage;
  filePath?: string;
  line?: number;
  message: string;
  remediation?: string;
}

export interface SecretFinding {
  id: string;
  filePath: string;
  line: number;
  ruleName: string;
  maskedPreview: string;
  note: string;
}

export interface AnalysisTimings {
  extractionMs: number;
  parsingMs: number;
  resolutionMs: number;
  metricsMs: number;
  totalMs: number;
}

export interface TsConfigAliases {
  configPath: string;
  moduleResolution?: string;
  module?: string;
  pathBase?: string;
  declaredBase?: boolean;
  baseUrl: string;
  paths: Record<string, string[]>;
}

export interface AnalysisSummary {
  totalDiscoveredEntries: number;
  analyzedFiles: number;
  metadataOnlyFiles: number;
  excludedEntries: number;
  parseErrorCount: number;
  resolvedEdgeCount: number;
  totalEvidenceCount: number;
  externalImportCount: number;
  unresolvedLocalCount: number;
  cycleCount: number;
  orphanCandidateCount: number;
  secretCandidateCount: number;
  languageBreakdown: Record<string, number>;
  timings: AnalysisTimings;
}

export interface AnalysisOptions {
  ignoredDirectories: string[];
  maxArchiveBytes: number;
  maxDecompressedBytes: number;
  maxFileCount: number;
  maxSingleFileBytes: number;
  includeSymbolEdges: boolean;
  scanSecretPatterns: boolean;
}

export const DEFAULT_ANALYSIS_OPTIONS: AnalysisOptions = {
  ignoredDirectories: [
    "node_modules",
    ".git",
    "dist",
    "build",
    "out",
    "coverage",
    ".next",
    ".nuxt",
    ".svelte-kit",
    ".turbo",
    ".cache",
    "__pycache__",
    ".venv",
    "venv",
    "vendor",
    "target",
  ],
  maxArchiveBytes: 1_000_000_000, // decimal GB, local ZIP only
  maxDecompressedBytes: 150 * 1024 * 1024, // retained source budget
  maxFileCount: 2500,
  maxSingleFileBytes: 1.5 * 1024 * 1024, // 1.5 MB per source file
  includeSymbolEdges: true,
  scanSecretPatterns: true,
};

export interface AnalysisProgressEvent {
  stage:
    | "reading-archive"
    | "filtering-files"
    | "parsing-source"
    | "resolving-imports"
    | "computing-metrics"
    | "ready";
  message: string;
  completed?: number;
  total?: number;
}
