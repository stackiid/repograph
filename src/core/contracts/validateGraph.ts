import { techShape, consistentTech } from "./technologies";
import { languageIds } from "./languageIds";
import { consistentRelationships } from "./relationshipIntegrity";
import { emptyRules, type RuleSet } from "./rules";
import { validateRules } from "../rules/schema";
import { rebuildTopology } from "../rules/apply";
import { frameworkNames, frameworkRoles, type FrameworkFinding } from "./frameworks";
import { referenceShape, validReferences, flowShape, validFlows } from "./validateIntelligence";
import { isOperationStage } from "../diagnostics/operationError";
import type {
  AnalysisOptions,
  AnalysisSummary,
  CycleGroup,
  DiagnosticItem,
  ExcludedEntryRecord,
  FileNode,
  NodeMetrics,
  ProjectGraph,
  RelationshipEdge,
  RelationshipEvidence,
  SavedWorkspaceRecord,
  SecretFinding,
  SymbolDefinition,
  TsConfigAliases,
  UnresolvedImportRecord,
} from "./types";
import { REPOGRAPH_SCHEMA_VERSION } from "./types";
import {
  count,
  dictionary,
  fields,
  flag,
  list,
  nullable,
  number,
  oneOf,
  optional,
  positive,
  record,
  text,
  timestamp,
} from "./guards";
import {
  normalizeRepoPath,
  getParentDirectory,
  getBaseName,
  getExtension,
} from "../archive/pathUtils";
import { OperationError } from "../diagnostics/operationError";

export const MAX_SNAPSHOT_BYTES = 64 * 1024 * 1024;
const id = (v: unknown): v is string => text(v) && v.length > 0 && v.length <= 16384;
const path = (v: unknown): v is string => id(v) && normalizeRepoPath(v).normalized === v;
const strings = list(text);
const confidence = oneOf("confirmed", "inferred", "unresolved", "unsupported");
const kind = oneOf(
  "import",
  "re-export",
  "dynamic-import",
  "jsx-reference",
  "hook-usage",
  "call-reference",
);
const unit = (v: unknown): v is number => number(v) && v <= 1;
export const validOptions = fields<AnalysisOptions>({
  ignoredDirectories: list(text, 512),
  maxArchiveBytes: positive,
  maxDecompressedBytes: positive,
  maxFileCount: positive,
  maxSingleFileBytes: positive,
  includeSymbolEdges: flag,
  scanSecretPatterns: flag,
});
const symbol = fields<SymbolDefinition>({
  id,
  name: text,
  kind: oneOf(
    "method",
    "function",
    "class",
    "component",
    "hook",
    "interface",
    "type",
    "enum",
    "variable",
  ),
  line: positive,
  column: optional(positive),
  endLine: optional(positive),
  endColumn: optional(positive),
  scope: optional(text),
  parameters: optional(strings),
  aliases: optional(strings),
  async: optional(flag),
  decorated: optional(flag),
  exported: flag,
  isDefaultExport: optional(flag),
});
const metrics = fields<NodeMetrics>({
  fanIn: count,
  fanOut: count,
  instability: unit,
  depthFromEntry: nullable(count),
  centralityScore: unit,
  isEntryCandidate: flag,
  isOrphanCandidate: flag,
  inCycle: flag,
  relatedTestIds: list(path),
});
const framework = fields<FrameworkFinding>({
  framework: oneOf(...frameworkNames),
  role: oneOf(...frameworkRoles),
  label: text,
  line: positive,
  column: positive,
  confidence: oneOf("confirmed", "inferred"),
  method: id,
  explanation: text,
});
const node = fields<FileNode>({
  id: path,
  path,
  name: text,
  extension: text,
  directory: text,
  language: oneOf(...languageIds),
  category: oneOf(
    "entry",
    "component",
    "hook",
    "route",
    "module",
    "test",
    "python",
    "config",
    "style",
    "asset",
  ),
  sizeBytes: count,
  lineCount: count,
  analysisStatus: oneOf("analyzed", "metadata-only", "skipped-limit", "parse-error"),
  symbols: list(symbol),
  technologies: optional(list(techShape, 4096)),
  frameworks: optional(list(framework)),
  branches: optional(fields({ decisions: count, nesting: count, lines: list(positive) })),
  routesDetected: strings,
  metrics,
});
const evidence = fields<RelationshipEvidence>({
  statementId: id,
  kind,
  specifier: text,
  symbolName: optional(text),
  line: positive,
  column: positive,
  endLine: optional(positive),
  endColumn: optional(positive),
  role: optional(oneOf("value", "type", "mixed", "lazy", "unknown")),
  codeSnippet: text,
  resolutionMethod: id,
  confidence,
  explanation: text,
});
const edge = fields<RelationshipEdge>({
  id,
  source: path,
  target: path,
  primaryKind: kind,
  kinds: list(kind, 6),
  confidence,
  inCycle: flag,
  evidence: list(evidence),
});
export { edge as validEdge };
const unresolved = fields<UnresolvedImportRecord>({
  id,
  sourceFileId: path,
  specifier: text,
  kind: oneOf("import", "re-export", "dynamic-import"),
  line: positive,
  column: positive,
  endLine: optional(positive),
  endColumn: optional(positive),
  role: optional(oneOf("value", "type", "mixed", "lazy", "unknown")),
  codeSnippet: text,
  resolutionMethod: optional(id),
  reason: oneOf(
    "external-package",
    "missing-local-target",
    "dynamic-expression",
    "unsupported-alias",
    "ambiguous-target",
    "unsupported-export",
  ),
  confidence,
  explanation: text,
});
const excluded = fields<ExcludedEntryRecord>({
  path: text,
  reason: oneOf(
    "ignored-directory",
    "ignored-pattern",
    "binary-file",
    "file-too-large",
    "file-limit-reached",
    "unsafe-path",
  ),
  detail: text,
});
const diagnostic = fields<DiagnosticItem>({
  id,
  severity: oneOf("info", "warning", "error"),
  stage: isOperationStage,
  filePath: optional(text),
  line: optional(positive),
  message: text,
  remediation: optional(text),
});
const cycle = fields<CycleGroup>({
  id,
  nodeIds: list(path),
  cyclePath: list(path),
  edgeIds: list(id),
});
const secret = fields<SecretFinding>({
  id,
  filePath: path,
  line: positive,
  ruleName: text,
  maskedPreview: (v): v is string =>
    text(v) && /^(?:\[masked\]|.{1,4}\*{12}|-----BEGIN \[REDACTED\] PRIVATE KEY-----)$/.test(v),
  note: text,
});
const aliases = fields<TsConfigAliases>({
  configPath: path,
  moduleResolution: optional(text),
  module: optional(text),
  pathBase: optional(text),
  declaredBase: optional(flag),
  baseUrl: text,
  paths: dictionary(strings),
});
const summary = fields<AnalysisSummary>({
  totalDiscoveredEntries: count,
  analyzedFiles: count,
  metadataOnlyFiles: count,
  excludedEntries: count,
  parseErrorCount: count,
  resolvedEdgeCount: count,
  totalEvidenceCount: count,
  externalImportCount: count,
  unresolvedLocalCount: count,
  cycleCount: count,
  orphanCandidateCount: count,
  secretCandidateCount: count,
  languageBreakdown: dictionary(count),
  timings: fields<AnalysisSummary["timings"]>({
    extractionMs: number,
    parsingMs: number,
    resolutionMs: number,
    metricsMs: number,
    totalMs: number,
  }),
});
const graphShape = fields<ProjectGraph>({
  technologyVersion: optional((v): v is 1 | 2 | 3 => v === 1 || v === 2 || v === 3),
  rules: (v): v is RuleSet => {
    try {
      validateRules(v);
      return true;
    } catch (err) {
      invalid(err instanceof Error ? err.message : "Invalid architecture rules.");
    }
  },
  schemaVersion: oneOf(REPOGRAPH_SCHEMA_VERSION),
  id,
  name: text,
  sourceKind: oneOf(
    "local-folder",
    "zip-upload",
    "github-archive",
    "demo-fixture",
    "snapshot-import",
  ),
  isDemo: flag,
  sourceOriginLabel: text,
  analyzedAt: timestamp,
  optionsUsed: validOptions,
  tsConfig: nullable(aliases),
  nodes: list(node, 20000),
  edges: list(edge),
  references: optional(list(referenceShape)),
  flows: optional(list(flowShape)),
  unresolvedImports: list(unresolved),
  excludedEntries: list(excluded),
  diagnostics: list(diagnostic),
  cycles: list(cycle),
  secretFindings: list(secret),
  summary,
  sourceContents: dictionary(text),
});

function invalid(detail: string): never {
  throw new OperationError(
    "snapshot",
    "Invalid snapshot: " + detail,
    "Restore a compatible export or reimport the project ZIP.",
  );
}

export function validateGraph(value: unknown): ProjectGraph {
  const old = record(value) && value.schemaVersion !== REPOGRAPH_SCHEMA_VERSION;
  if (old && record(value) && value.sourceKind === "local-folder")
    invalid("Unexpected legacy folder origin.");
  const earlier = old && record(value) && value.schemaVersion !== "1.6.0";
  if (record(value) && value.schemaVersion === "1.6.0")
    value = { ...value, schemaVersion: REPOGRAPH_SCHEMA_VERSION };
  if (record(value) && value.schemaVersion === "1.5.0")
    value = { ...value, schemaVersion: REPOGRAPH_SCHEMA_VERSION };
  if (record(value) && value.schemaVersion === "1.4.0") {
    if (
      value.technologyVersion !== undefined &&
      value.technologyVersion !== 1 &&
      value.technologyVersion !== 2
    )
      invalid("Unsupported previous technology version.");
    value = { ...value, schemaVersion: REPOGRAPH_SCHEMA_VERSION };
  }
  if (record(value) && value.schemaVersion === "1.3.0") {
    if (value.technologyVersion !== undefined && value.technologyVersion !== 1)
      invalid("Unsupported previous technology version.");
    value = { ...value, schemaVersion: REPOGRAPH_SCHEMA_VERSION };
  }
  if (record(value) && ["1.0.0", "1.1.0", "1.2.0"].includes(String(value.schemaVersion))) {
    if (
      "technologyVersion" in value ||
      (Array.isArray(value.nodes) && value.nodes.some((n) => record(n) && "technologies" in n))
    )
      invalid("unexpected technology data in old schema.");
    if (value.schemaVersion === "1.2.0")
      value = { ...value, schemaVersion: REPOGRAPH_SCHEMA_VERSION };
  }
  const legacy =
    record(value) && (value.schemaVersion === "1.0.0" || value.schemaVersion === "1.1.0");
  if (legacy && record(value)) {
    if ("rules" in value) invalid("unexpected architecture rules in an old schema.");
    value = { ...value, schemaVersion: REPOGRAPH_SCHEMA_VERSION, rules: emptyRules() };
  }
  if (!record(value) || value.schemaVersion !== REPOGRAPH_SCHEMA_VERSION)
    invalid("unsupported schema version.");
  if (!graphShape(value)) invalid("malformed or oversized graph record.");
  function spans(v: RelationshipEvidence | UnresolvedImportRecord, count: number) {
    if (earlier && (v.role !== undefined || v.endLine !== undefined || v.endColumn !== undefined))
      return false;
    if (v.endLine === undefined) return v.endColumn === undefined;
    return (
      v.endColumn !== undefined &&
      v.endLine <= count &&
      (v.endLine > v.line || (v.endLine === v.line && v.endColumn > v.column))
    );
  }
  const nodes = new Map(value.nodes.map((n) => [n.id, n]));
  if (value.flows && (!value.references || !validFlows(value.flows, value.references, value.nodes)))
    invalid("invalid data flow.");
  if (value.references && !validReferences(nodes, value.references))
    invalid("invalid symbol, reference or location.");
  const edges = new Set(value.edges.map((e) => e.id));
  if (nodes.size !== value.nodes.length || edges.size !== value.edges.length)
    invalid("duplicate graph identity.");
  let techCount = 0;
  for (const n of nodes.values()) {
    techCount += n.technologies?.length ?? 0;
    if (
      techCount > 200000 ||
      (n.technologies && !value.technologyVersion) ||
      !consistentTech(n, value.sourceContents[n.id], value.technologyVersion)
    )
      invalid("invalid technology evidence.");
    if (
      n.branches &&
      (n.analysisStatus !== "analyzed" ||
        !["javascript", "typescript", "jsx", "tsx"].includes(n.language) ||
        n.branches.lines.length !== n.branches.decisions ||
        n.branches.lines.some((l) => l > n.lineCount))
    )
      invalid("invalid branch profile.");
    if (n.frameworks?.some((f) => f.line > n.lineCount))
      invalid("framework finding outside source.");
    if (
      n.path !== n.id ||
      n.directory !== getParentDirectory(n.path) ||
      n.name !== getBaseName(n.path) ||
      n.extension !== getExtension(n.path) ||
      n.metrics.relatedTestIds.some((k) => !nodes.has(k))
    )
      invalid("inconsistent file record.");
    if (
      n.symbols.some(
        (s) =>
          s.line > n.lineCount ||
          (s.endLine !== undefined && (s.endLine < s.line || s.endLine > n.lineCount)),
      )
    )
      invalid("symbol location outside its file.");
  }
  if (Object.keys(value.sourceContents).some((k) => !nodes.has(k))) invalid("unknown source path.");
  for (const e of value.edges) {
    const source = nodes.get(e.source);
    if (
      !source ||
      !nodes.has(e.target) ||
      !e.kinds.includes(e.primaryKind) ||
      !e.evidence.length ||
      e.evidence.some(
        (v) =>
          !e.kinds.includes(v.kind) || v.line > source.lineCount || !spans(v, source.lineCount),
      )
    )
      invalid("invalid relationship or evidence reference.");
  }
  if (
    value.unresolvedImports.some(
      (u) =>
        !spans(u, nodes.get(u.sourceFileId)?.lineCount ?? 0) ||
        u.line > (nodes.get(u.sourceFileId)?.lineCount ?? 0),
    ) ||
    value.secretFindings.some((f) => f.line > (nodes.get(f.filePath)?.lineCount ?? 0))
  )
    invalid("unknown finding source.");
  for (const c of value.cycles)
    if (
      !c.nodeIds.length ||
      c.cyclePath.length < 2 ||
      [...c.nodeIds, ...c.cyclePath].some((k) => !nodes.has(k)) ||
      c.edgeIds.some((k) => !edges.has(k))
    )
      invalid("unknown cycle member.");
  const s = value.summary;
  const languages = new Map<string, number>();
  for (const n of nodes.values()) languages.set(n.language, (languages.get(n.language) ?? 0) + 1);
  if (
    s.analyzedFiles !== value.nodes.filter((n) => n.analysisStatus === "analyzed").length ||
    s.parseErrorCount !== value.nodes.filter((n) => n.analysisStatus === "parse-error").length ||
    s.externalImportCount !==
      value.unresolvedImports.filter((u) => u.reason === "external-package").length ||
    Object.keys(s.languageBreakdown).length !== languages.size ||
    [...languages].some(([k, count]) => s.languageBreakdown[k] !== count)
  )
    invalid("inconsistent metric coverage.");
  if (
    s.analyzedFiles + s.metadataOnlyFiles + s.parseErrorCount !== nodes.size ||
    s.excludedEntries !== value.excludedEntries.length ||
    s.externalImportCount + s.unresolvedLocalCount !== value.unresolvedImports.length ||
    s.resolvedEdgeCount !== edges.size ||
    s.cycleCount !== value.cycles.length ||
    s.secretCandidateCount !== value.secretFindings.length ||
    s.totalEvidenceCount > 200_000 ||
    s.totalEvidenceCount !== value.edges.reduce((sum, e) => sum + e.evidence.length, 0)
  )
    invalid("inconsistent inventory counts.");
  if (!consistentRelationships(value.edges))
    invalid("relationship summaries disagree with their evidence.");
  let fresh: ProjectGraph;
  try {
    fresh = rebuildTopology(value);
  } catch (err) {
    invalid(err instanceof Error ? err.message : "Invalid architecture settings.");
  }
  if (legacy) return fresh;
  const same = (a: string[], b: string[]) => a.length === b.length && a.every((v, i) => v === b[i]);
  if (
    fresh.cycles.length !== value.cycles.length ||
    value.cycles.some((c, i) => {
      const current = fresh.cycles[i];
      return (
        c.id !== current.id ||
        !same(c.cyclePath, current.cyclePath) ||
        !same(c.nodeIds, current.nodeIds) ||
        !same(c.edgeIds, current.edgeIds)
      );
    }) ||
    value.edges.some((e, i) => e.inCycle !== fresh.edges[i].inCycle)
  )
    invalid("cycle does not match graph evidence.");
  if (
    fresh.summary.orphanCandidateCount !== s.orphanCandidateCount ||
    value.nodes.some((n, i) => {
      const a = n.metrics,
        b = fresh.nodes[i].metrics;
      return (
        a.fanIn !== b.fanIn ||
        a.fanOut !== b.fanOut ||
        a.instability !== b.instability ||
        a.centralityScore !== b.centralityScore ||
        a.inCycle !== b.inCycle ||
        a.isEntryCandidate !== b.isEntryCandidate ||
        a.depthFromEntry !== b.depthFromEntry ||
        a.isOrphanCandidate !== b.isOrphanCandidate
      );
    })
  )
    invalid("metrics do not match entries and edges.");
  return value;
}
const validNavigation = fields<import("./project").Exploration>({
  history: list(path, 100),
  cursor: count,
  pins: list(path, 100),
  bookmarks: list(
    fields<{ id: string; name: string }>({
      id: path,
      name: (v): v is string => text(v) && v.length <= 80 && !!v.trim(),
    }),
    100,
  ),
});
const workspace = fields<SavedWorkspaceRecord>({
  navigation: optional(validNavigation),
  schemaVersion: oneOf(REPOGRAPH_SCHEMA_VERSION),
  id,
  name: text,
  isDemo: flag,
  sourceOriginLabel: text,
  savedAt: timestamp,
  nodeCount: count,
  edgeCount: count,
  includesSourceText: flag,
  estimatedBytes: count,
  graph: (v): v is ProjectGraph => !!validateGraph(v),
});
export function validateWorkspace(v: unknown): SavedWorkspaceRecord {
  if (
    record(v) &&
    record(v.graph) &&
    (v.schemaVersion === "1.0.0" ||
      v.schemaVersion === "1.1.0" ||
      v.schemaVersion === "1.2.0" ||
      v.schemaVersion === "1.3.0" ||
      v.schemaVersion === "1.4.0" ||
      v.schemaVersion === "1.5.0" ||
      v.schemaVersion === "1.6.0") &&
    v.graph.schemaVersion === v.schemaVersion
  )
    v = { ...v, schemaVersion: REPOGRAPH_SCHEMA_VERSION, graph: validateGraph(v.graph) };
  if (record(v) && record(v.graph) && v.schemaVersion !== v.graph.schemaVersion)
    invalid("workspace schema mismatch.");
  if (
    !workspace(v) ||
    v.graph.id !== v.id ||
    v.nodeCount !== v.graph.nodes.length ||
    v.edgeCount !== v.graph.edges.length ||
    (!v.includesSourceText && Object.keys(v.graph.sourceContents).length > 0)
  )
    invalid("inconsistent saved workspace.");
  return v;
}
