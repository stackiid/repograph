import { isBinaryExtension, getExtension, matchesIgnoredDirectory } from "./pathUtils";
import type { AnalysisOptions } from "../contracts/types";
import type { ZipMember } from "./zipDirectory";
export const sourceCeiling = (o: AnalysisOptions) =>
  Math.min(256 * 1024 ** 2, o.maxDecompressedBytes);
export function zipScope(members: ZipMember[], options: AnalysisOptions) {
  let sources = 0,
    metadata = 0,
    ignored = 0,
    bytes = 0,
    total = 0,
    omitted = 0;
  for (const m of members) {
    total += m.size;
    if (m.directory) continue;
    if (
      m.exclusion ||
      matchesIgnoredDirectory(m.path, options.ignoredDirectories) ||
      isBinaryExtension(getExtension(m.path))
    ) {
      ignored++;
      continue;
    }
    if (sources + metadata >= Math.min(options.maxFileCount, 10000)) {
      omitted++;
      continue;
    }
    if (m.size > Math.min(options.maxSingleFileBytes, 8 * 1024 ** 2)) {
      metadata++;
      continue;
    }
    if (m.size > sourceCeiling(options) - bytes) {
      omitted++;
      continue;
    }
    sources++;
    bytes += m.size;
  }
  return { sources, metadata, ignored, bytes, total, omitted };
}
