import type { AnalysisTimings } from "../contracts/analysis";
export const stageNames = {
  extractionMs: "Inventory and file reading",
  parsingMs: "File parsing",
  resolutionMs: "Resolution and index",
  constructionMs: "Graph construction",
  metricsMs: "Metrics and cycles",
  totalMs: "Analysis total",
  layoutMs: "Layout",
  renderMs: "Render to next frames",
  filterMs: "File search and filters",
  searchMs: "Source search",
  saveMs: "Project save",
  exportMs: "File export",
} as const;
export type Stage = keyof typeof stageNames;
export type Timings = Partial<Record<Stage, number>>;
export type SessionStage = Exclude<Stage, keyof AnalysisTimings>;
// Key by the timing record, never a project path. No entries are added to serialized graphs.
const records = new WeakMap<AnalysisTimings, Timings>();
export function sample(key: AnalysisTimings, stage: SessionStage, ms: number) {
  if (!Number.isFinite(ms) || ms < 0) return;
  const saved = records.get(key) ?? {};
  saved[stage] = Math.round(ms * 10) / 10;
  records.set(key, saved);
}
export function timings(key: AnalysisTimings) {
  const result: Timings = {};
  const all: Timings = { ...key, ...records.get(key) };
  for (const stage of Object.keys(stageNames) as Stage[]) {
    const n = all[stage];
    if (typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 86400000)
      result[stage] = Math.round(n * 10) / 10;
  }
  return result;
}
export function measure<T>(job: () => T) {
  const start = performance.now(),
    value = job(),
    end = performance.now();
  return { value, elapsed: end - start, end };
}
