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

export const REPOGRAPH_SCHEMA_VERSION = "1.7.0" as const;

export const REPOGRAPH_GITHUB_REPO_URL = "https://github.com/stackiid/repograph";

export interface ProjectGraph {
  technologyVersion?: 1 | 2 | 3;
  rules: import("./rules").RuleSet;
  schemaVersion: typeof REPOGRAPH_SCHEMA_VERSION;
  id: string;
  name: string;
  sourceKind: "local-folder" | "zip-upload" | "github-archive" | "demo-fixture" | "snapshot-import";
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
  focusDirection: "incoming" | "outgoing" | "both";
  groupBy: "folder" | "package" | "feature";
  autoGroup: boolean;
  collapsedDirectories: string[];
}

export interface Exploration {
  history: string[];
  cursor: number;
  pins: string[];
  bookmarks: { name: string; id: string }[];
}
export interface SavedWorkspaceRecord {
  navigation?: Exploration;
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
