import type { DiagnosticItem, AnalysisTimings } from "../contracts/analysis";
import {
  isOperationStage,
  operationStages,
  OperationError,
  type OperationStage,
} from "./operationError";

const categories: Record<OperationStage, string> = {
  archive: "Archive read or validation",
  inventory: "File selection or limits",
  parser: "Source parsing",
  resolver: "Dependency resolution",
  analysis: "Graph analysis",
  worker: "Worker processing",
  persistence: "Browser storage",
  export: "Local export",
  snapshot: "Snapshot validation",
  security: "Local pattern scan",
};
export function failureStage(error: unknown, fallback: OperationStage) {
  return error instanceof OperationError && isOperationStage(error.stage) ? error.stage : fallback;
}
const failures = new WeakMap<AnalysisTimings, Map<OperationStage, number>>();
export function recordFailure(key: AnalysisTimings, error: unknown, fallback: OperationStage) {
  const stage = failureStage(error, fallback);
  const events = failures.get(key) ?? new Map<OperationStage, number>();
  events.set(stage, (events.get(stage) ?? 0) + 1);
  failures.set(key, events);
}
export function issueSummary(
  items: DiagnosticItem[],
  key?: AnalysisTimings,
  lastFailure?: OperationStage,
) {
  const issues = [];
  for (const stage of operationStages) {
    const group = items.filter((item) => item.stage === stage);
    const count =
      (key ? failures.get(key)?.get(stage) : undefined) ?? (stage === lastFailure ? 1 : 0);
    if (group.length || count)
      issues.push({
        stage,
        category: categories[stage],
        errors: group.filter((item) => item.severity === "error").length,
        warnings: group.filter((item) => item.severity === "warning").length,
        information: group.filter((item) => item.severity === "info").length,
        operationFailures: count,
      });
  }
  return issues;
}
