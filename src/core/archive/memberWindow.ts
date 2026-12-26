import type { ZipMember } from "./zipDirectory";
import { readZipMember } from "./readZipMember";
import { isBinaryExtension, getExtension, matchesIgnoredDirectory } from "./pathUtils";
import type { AnalysisOptions } from "../contracts/types";

// A short window keeps small deflate streams busy while the reader consumes
// results in archive order. Never speculatively inflate excluded or large files.
export function memberWindow(
  bytes: Uint8Array,
  members: ZipMember[],
  options: AnalysisOptions,
  signal?: AbortSignal,
) {
  type Result = { data: Uint8Array } | { error: unknown };
  const pending = new Map<number, Promise<Result>>();
  const limit = Math.min(options.maxSingleFileBytes, 128 * 1024);
  return async (index: number, available: number) => {
    const item = members[index];
    if (item.size > limit || item.method !== 8 || members.length < 80)
      return readZipMember(bytes, item, signal);
    for (let i = index; i < Math.min(index + 6, index + available, members.length); i++) {
      const next = members[i];
      if (pending.has(i)) continue;
      if (
        next.size > limit ||
        next.method !== 8 ||
        isBinaryExtension(getExtension(next.path)) ||
        matchesIgnoredDirectory(next.path, options.ignoredDirectories)
      )
        break;
      pending.set(
        i,
        readZipMember(bytes, next, signal).then(
          (data) => ({ data }),
          (error) => ({ error }),
        ),
      );
    }
    const read = pending.get(index);
    if (!read) return readZipMember(bytes, item, signal);
    pending.delete(index);
    const result = await read;
    if ("error" in result) throw result.error;
    return result.data;
  };
}
