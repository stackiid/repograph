import type {
  RelationshipKind,
  UnresolvedImportRecord,
  RelationshipEdge,
  CycleGroup,
} from "./relationships";
import type { FileNode, ExcludedEntryRecord } from "./files";
import type {
  DiagnosticItem,
  SecretFinding,
  TsConfigAliases,
  AnalysisSummary,
  AnalysisOptions,
} from "./analysis";

export const REPOGRAPH_SCHEMA_VERSION = "1.2.0" as const;

export const REPOGRAPH_GITHUB_REPO_URL = "https://github.com/repograph-dev/repograph";

export interface ProjectGraph {
  rules: import("./rules").RuleSet;
  schemaVersion: typeof REPOGRAPH_SCHEMA_VERSION;
  id: string;
  name: string;
  sourceKind: "zip-upload" | "github-archive" | "demo-fixture" | "snapshot-import";
  isDemo: boolean;
  sourceOriginLabel: string;
  analyzedAt: string;
  optionsUsed: AnalysisOptions;
  tsConfig: TsConfigAliases | null;
  nodes: FileNode[];
  edges: RelationshipEdge[];
  flows?: import("./intelligence").DataFlow[];
  references?: import("./intelligence").SymbolReference[];
  unresolvedImports: UnresolvedImportRecord[];
  excludedEntries: ExcludedEntryRecord[];
  diagnostics: DiagnosticItem[];
  cycles: CycleGroup[];
  secretFindings: SecretFinding[];
  summary: AnalysisSummary;
  sourceContents: Record<string, string>;
}

export interface GraphFilterState {
  searchQuery: string;
  selectedExtensions: string[];
  selectedDirectories: string[];
  enabledRelationshipKinds: RelationshipKind[];
  onlyCycles: boolean;
  onlyOrphans: boolean;
  hideIsolated: boolean;
  focusNodeId: string | null;
  focusDepth: number;
  collapsedDirectories: string[];
}

export interface SavedWorkspaceRecord {
  schemaVersion: typeof REPOGRAPH_SCHEMA_VERSION;
  id: string;
  name: string;
  isDemo: boolean;
  sourceOriginLabel: string;
  savedAt: string;
  nodeCount: number;
  edgeCount: number;
  includesSourceText: boolean;
  estimatedBytes: number;
  graph: ProjectGraph;
}
