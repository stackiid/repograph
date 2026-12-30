import { getExtension, isBinaryExtension, matchesIgnoredDirectory } from "./pathUtils";
import type { AnalysisOptions } from "../contracts/types";

export const sourceCeiling = (o: AnalysisOptions) =>
  Math.min(256 * 1024 ** 2, o.maxDecompressedBytes);
export type InventoryEntry = { path: string; size: number };
export function classify(
  entry: InventoryEntry,
  o: AnalysisOptions,
  count: number,
  remaining: number,
) {
  if (matchesIgnoredDirectory(entry.path, o.ignoredDirectories)) return "ignored-directory";
  if (count >= Math.min(o.maxFileCount, 10000)) return "file-limit-reached";
  if (isBinaryExtension(getExtension(entry.path))) return "binary-file";
  if (entry.size > Math.min(o.maxSingleFileBytes, 8 * 1024 ** 2)) return "file-too-large";
  if (entry.size > remaining) return "file-limit-reached";
  return "source";
}
