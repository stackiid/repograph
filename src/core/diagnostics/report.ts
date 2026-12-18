import { appVersion } from "../contracts/release";
import { REPOGRAPH_SCHEMA_VERSION, type ProjectGraph } from "../contracts/project";
import { timings } from "../performance/session";
import { capabilities } from "./capabilities";
import { issueSummary } from "./issues";
import type { OperationStage } from "./operationError";

// Construct a closed report from known scalar fields. Never copy graph records or error objects.
export function diagnosticReport(graph?: ProjectGraph, lastFailure?: OperationStage) {
  const summary = graph?.summary;
  const data = {
    format: "RepoGraph diagnostics",
    version: 1,
    appVersion,
    graphSchema: REPOGRAPH_SCHEMA_VERSION,
    capabilities: capabilities(),
    counts: graph
      ? {
          files: graph.nodes.length,
          links: graph.edges.length,
          cycles: graph.cycles.length,
          excluded: graph.excludedEntries.length,
          parseErrors: graph.nodes.filter((n) => n.analysisStatus === "parse-error").length,
          unresolved: graph.unresolvedImports.length,
          patternCandidates: graph.secretFindings.length,
          diagnostics: graph.diagnostics.length,
        }
      : null,
    timingsMs: summary ? timings(summary.timings) : {},
    issues: issueSummary(graph?.diagnostics ?? [], summary?.timings, lastFailure),
  };
  return JSON.stringify(data, null, 2);
}
