import type { AnalysisOptions } from "../contracts/types";
import { validOptions } from "../contracts/validateGraph";
import { record, text, list, optional } from "../contracts/guards";
import { normalizeRepoPath } from "../archive/pathUtils";
export interface AnalysisSettings extends AnalysisOptions {
  scanExclusions?: string[];
}
export const validExclusions = list((v): v is string => {
  if (!text(v) || !v || v.length > 256 || v !== v.trim() || v.includes("*")) return false;
  const path = v.replace(/\/$/, "");
  const checked = normalizeRepoPath(path);
  return !!path && checked.safe && checked.normalized === path;
}, 64);
export function validSettings(v: unknown): v is AnalysisSettings {
  if (!record(v)) return false;
  const { scanExclusions, ...options } = v;
  return optional(validExclusions)(scanExclusions) && validOptions(options);
}
export function skipScan(path: string, exclusions: string[] = []) {
  return exclusions.some((e) => (e.endsWith("/") ? path.startsWith(e) : path === e));
}
