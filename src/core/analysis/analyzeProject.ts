import { emptyRules } from "../contracts/rules";
import { deriveFlows } from "../calls/dataFlow";
import { indexReferences } from "../symbols/references";
import { normalizeRepoPath } from "../archive/pathUtils";
import { validOptions, validateGraph } from "../contracts/validateGraph";
import { OperationError } from "../diagnostics/operationError";
import {
  DEFAULT_ANALYSIS_OPTIONS,
  REPOGRAPH_SCHEMA_VERSION,
  type AnalysisOptions,
  type AnalysisProgressEvent,
  type DiagnosticItem,
  type ExcludedEntryRecord,
  type ProjectGraph,
  type RelationshipEdge,
} from "../contracts/types";
import { extractZipArchive } from "../archive/zipReader";
import { configLookup } from "../resolution/scopedConfigs";
import { indexPackages } from "../resolution/workspacePackages";
import { checkCancellation } from "../diagnostics/operationError";
import { detectCircularDependencies } from "../graph/cycleDetector";
import { enrichGraphMetrics } from "../graph/metricsEngine";

import type { AnalyzeVirtualProjectInput } from "./analysisInput";
import { parseInventory } from "./parseInventory";
import { linkRelationships } from "./linkRelationships";
export type { AnalyzeVirtualProjectInput } from "./analysisInput";
export async function analyzeZipProject(
  archive: ArrayBuffer | Blob | Uint8Array,
  meta: {
    name: string;
    sourceKind: ProjectGraph["sourceKind"];
    isDemo?: boolean;
    sourceOriginLabel: string;
  },
  options?: Partial<AnalysisOptions>,
  onProgress?: (event: AnalysisProgressEvent) => void,
  signal?: AbortSignal,
  parserSession?: AnalyzeVirtualProjectInput["parserSession"],
): Promise<ProjectGraph> {
  const mergedOptions: AnalysisOptions = {
    ...DEFAULT_ANALYSIS_OPTIONS,
    ...options,
  };

  const t0 = performance.now();
  const extracted = await extractZipArchive(archive, mergedOptions, onProgress, signal);
  if (!extracted.files.length)
    throw new OperationError(
      "inventory",
      "No readable files in this ZIP.",
      "Check ignored folders, unsafe paths and binary file types.",
    );
  const extractionMs = Number((performance.now() - t0).toFixed(1));

  return analyzeExtractedFiles({
    name: meta.name,
    sourceKind: meta.sourceKind,
    isDemo: Boolean(meta.isDemo),
    sourceOriginLabel: meta.sourceOriginLabel,
    files: extracted.files,
    totalDiscoveredEntries: extracted.totalDiscoveredEntries,
    initialExcluded: extracted.excludedEntries,
    initialDiagnostics: extracted.diagnostics,
    extractionMs,
    options: mergedOptions,
    onProgress,
    signal,
    parserSession,
  });
}

export async function analyzeExtractedFiles(
  input: AnalyzeVirtualProjectInput,
): Promise<ProjectGraph> {
  checkCancellation(input.signal);
  const overallStart = performance.now();
  const options: AnalysisOptions = {
    ...DEFAULT_ANALYSIS_OPTIONS,
    ...input.options,
  };

  const diagnostics: DiagnosticItem[] = [...(input.initialDiagnostics ?? [])];
  const excludedEntries: ExcludedEntryRecord[] = [...(input.initialExcluded ?? [])];
  const sourceContents: Record<string, string> = Object.create(null);

  if (!validOptions(options) || input.files.length > Math.min(options.maxFileCount, 20000)) {
    throw new OperationError(
      "inventory",
      "Invalid options or file count.",
      "Review the analysis limits.",
    );
  }
  const paths = new Set<string>();
  for (const raw of input.files) {
    const safe = normalizeRepoPath(raw.path);
    if (!safe.safe || safe.normalized !== raw.path || paths.has(raw.path))
      throw new OperationError(
        "inventory",
        "Invalid or duplicate repository path.",
        "Choose a ZIP with unique relative paths.",
      );
    paths.add(raw.path);
    if (raw.content !== null) {
      sourceContents[raw.path] = raw.content;
    }
  }

  input.parserSession?.begin(input.files, options, input.signal);
  const configFor = configLookup(sourceContents, diagnostics);
  const tsConfig = configFor("tsconfig.json");
  const packages = indexPackages(sourceContents, diagnostics);

  const {
    parsedByFile,
    preliminaryNodes,
    analyzedFiles,
    metadataOnlyFiles,
    parseErrorCount,
    parsingMs,
    secretFindings,
    languageBreakdown,
  } = await parseInventory(input, options, diagnostics);
  const {
    rawEdges,
    bindings,
    unresolvedImports,
    externalImportCount,
    unresolvedLocalCount,
    totalEvidenceCount,
    resolutionMs,
  } = await linkRelationships(
    input,
    options,
    preliminaryNodes,
    parsedByFile,
    configFor,
    packages,
    diagnostics,
  );
  const indexStart = performance.now();
  const index = options.includeSymbolEdges
    ? await indexReferences(preliminaryNodes, parsedByFile, bindings, input.signal)
    : undefined;
  const references = index?.references ?? [];
  const flows = index ? deriveFlows(references, index.catalog, index.inputs, input.signal) : [];
  const indexMs = performance.now() - indexStart;
  // Stage 3: Build edges, detect SCC circular dependencies, and compute graph metrics
  const metricsStart = performance.now();
  input.onProgress?.({
    stage: "computing-metrics",
    message: "Detecting circular dependencies and computing module centrality...",
  });

  checkCancellation(input.signal);
  const cycleAnalysis = detectCircularDependencies(
    preliminaryNodes.map((n) => n.id),
    rawEdges,
  );

  const edgesWithCycles: RelationshipEdge[] = rawEdges.map((edge) => ({
    ...edge,
    inCycle: cycleAnalysis.cycleEdgeIds.has(edge.id),
  }));

  const finalNodes = enrichGraphMetrics(
    preliminaryNodes,
    edgesWithCycles,
    cycleAnalysis.cycleNodeIds,
  );

  const orphanCandidateCount = finalNodes.filter((n) => n.metrics.isOrphanCandidate).length;
  const metricsMs = Number((performance.now() - metricsStart).toFixed(1));
  const totalMs = Number(
    ((input.extractionMs ?? 0) + (performance.now() - overallStart)).toFixed(1),
  );

  checkCancellation(input.signal);
  const graph: ProjectGraph = {
    schemaVersion: REPOGRAPH_SCHEMA_VERSION,
    rules: emptyRules(),
    id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: input.name,
    sourceKind: input.sourceKind,
    isDemo: input.isDemo,
    sourceOriginLabel: input.sourceOriginLabel,
    analyzedAt: new Date().toISOString(),
    optionsUsed: options,
    tsConfig,
    nodes: finalNodes,
    references,
    flows,
    edges: edgesWithCycles,
    unresolvedImports: unresolvedImports.sort(
      (a, b) =>
        a.sourceFileId.localeCompare(b.sourceFileId) || a.line - b.line || a.column - b.column,
    ),
    excludedEntries,
    diagnostics,
    cycles: cycleAnalysis.cycles,
    secretFindings,
    summary: {
      totalDiscoveredEntries:
        input.totalDiscoveredEntries ?? input.files.length + excludedEntries.length,
      analyzedFiles,
      metadataOnlyFiles,
      excludedEntries: excludedEntries.length,
      parseErrorCount,
      resolvedEdgeCount: edgesWithCycles.length,
      totalEvidenceCount,
      externalImportCount,
      unresolvedLocalCount,
      cycleCount: cycleAnalysis.cycles.length,
      orphanCandidateCount,
      secretCandidateCount: secretFindings.length,
      languageBreakdown,
      timings: {
        extractionMs: input.extractionMs ?? 0,
        parsingMs,
        resolutionMs: Number((resolutionMs + indexMs).toFixed(1)),
        metricsMs,
        totalMs,
      },
    },
    sourceContents,
  };
  validateGraph(graph);
  checkCancellation(input.signal);
  input.parserSession?.commit();
  input.onProgress?.({ stage: "ready", message: "Graph analysis complete." });
  return graph;
}

export { filterProjectGraphView } from "../graph/filterProjectGraphView";
