export const relationshipKinds = [
  "import",
  "re-export",
  "dynamic-import",
  "jsx-reference",
  "hook-usage",
  "call-reference",
] as const;
export type RelationshipKind = (typeof relationshipKinds)[number];

export type ConfidenceLevel = "confirmed" | "inferred" | "unresolved" | "unsupported";

export interface UnresolvedImportRecord {
  id: string;
  sourceFileId: string;
  specifier: string;
  kind: "import" | "re-export" | "dynamic-import";
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
  role?: "type" | "value" | "mixed" | "lazy" | "unknown";
  codeSnippet: string;
  resolutionMethod?: string;
  reason:
    | "external-package"
    | "missing-local-target"
    | "dynamic-expression"
    | "unsupported-alias"
    | "ambiguous-target"
    | "unsupported-export";
  confidence: ConfidenceLevel;
  explanation: string;
}

export interface RelationshipEvidence {
  statementId: string;
  kind: RelationshipKind;
  specifier: string;
  symbolName?: string;
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
  role?: "type" | "value" | "mixed" | "lazy" | "unknown";
  codeSnippet: string;
  resolutionMethod: string;
  confidence: ConfidenceLevel;
  explanation: string;
}

export interface RelationshipEdge {
  id: string;
  source: string;
  target: string;
  primaryKind: RelationshipKind;
  kinds: RelationshipKind[];
  confidence: ConfidenceLevel;
  inCycle: boolean;
  evidence: RelationshipEvidence[];
}

export interface CycleGroup {
  id: string;
  nodeIds: string[];
  cyclePath: string[];
  edgeIds: string[];
}

export interface ResolutionOutcome {
  resolvedTargetId: string | null;
  confidence: ConfidenceLevel;
  resolutionMethod: string;
  unresolvedReason?:
    | "external-package"
    | "missing-local-target"
    | "dynamic-expression"
    | "unsupported-alias"
    | "ambiguous-target"
    | "unsupported-export";
  explanation: string;
}
