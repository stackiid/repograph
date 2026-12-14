import type { AnalysisOptions } from "../contracts/types";
import { validOptions } from "../contracts/validateGraph";
import { OperationError } from "../diagnostics/operationError";
import { normalizeRepoPath } from "./pathUtils";

export interface ZipMember {
  name: string;
  path: string;
  exclusion?: string;
  directory: boolean;
  offset: number;
  compressed: number;
  size: number;
  method: number;
  crc: number;
}

export function archiveFailure(message: string): never {
  throw new OperationError(
    "archive",
    message,
    "Use a standard UTF-8 ZIP with stored or deflated files, or choose a smaller repository.",
  );
}

const utf8 = new TextDecoder("utf-8", { fatal: true });

/** Only inspect declared records. Compressed bytes can also contain ZIP signatures. */
export function inspectZip(bytes: Uint8Array, options: AnalysisOptions): ZipMember[] {
  if (!validOptions(options)) archiveFailure("Invalid analysis resource limits.");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u16 = (p: number) => view.getUint16(p, true);
  const u32 = (p: number) => view.getUint32(p, true);
  let end = bytes.length - 22;
  const first = Math.max(0, end - 65535);
  while (end >= first && (u32(end) !== 0x06054b50 || end + 22 + u16(end + 20) !== bytes.length))
    end--;
  if (end < first) archiveFailure("Missing ZIP end record.");
  const count = u16(end + 10);
  const start = u32(end + 16);
  if (
    u16(end + 4) ||
    u16(end + 6) ||
    u16(end + 8) !== count ||
    count > 20000 ||
    start + u32(end + 12) !== end
  )
    archiveFailure("Invalid or unsupported ZIP directory, or more than 20,000 entries.");
  const names = new Set<string>();
  const members: ZipMember[] = [];
  const ranges: { start: number; end: number }[] = [];
  let total = 0;
  let pos = start;
  for (let i = 0; i < count; i++) {
    if (pos + 46 > end || u32(pos) !== 0x02014b50) archiveFailure("Invalid ZIP central header.");
    const flags = u16(pos + 8),
      method = u16(pos + 10),
      crc = u32(pos + 16);
    const compressed = u32(pos + 20),
      size = u32(pos + 24),
      local = u32(pos + 42);
    const nameLength = u16(pos + 28),
      extra = u16(pos + 30),
      comment = u16(pos + 32);
    const next = pos + 46 + nameLength + extra + comment;
    if (
      !nameLength ||
      next > end ||
      local + 30 > start ||
      u32(local) !== 0x04034b50 ||
      u16(pos + 34) !== 0
    )
      archiveFailure("ZIP member has an invalid header offset.");
    if (flags & ~0x080e || ![0, 8].includes(method) || (method === 0 && size !== compressed))
      archiveFailure("Unsupported ZIP encoding, encryption or compression.");
    if (u16(local + 6) !== flags || u16(local + 8) !== method || u16(local + 26) !== nameLength)
      archiveFailure("Inconsistent ZIP local header.");
    const offset = local + 30 + nameLength + u16(local + 28);
    let dataEnd = offset + compressed;
    if (dataEnd > start) archiveFailure("Truncated ZIP member.");
    const raw = bytes.subarray(pos + 46, pos + 46 + nameLength);
    if (!raw.every((b, j) => b === bytes[local + 30 + j]))
      archiveFailure("ZIP member names disagree.");
    if (flags & 8) {
      if (dataEnd + 4 <= start && u32(dataEnd) === 0x08074b50) dataEnd += 4;
      if (
        dataEnd + 12 > start ||
        u32(dataEnd) !== crc ||
        u32(dataEnd + 4) !== compressed ||
        u32(dataEnd + 8) !== size
      )
        archiveFailure("Invalid ZIP data descriptor.");
      dataEnd += 12;
    } else if (
      u32(local + 14) !== crc ||
      u32(local + 18) !== compressed ||
      u32(local + 22) !== size
    )
      archiveFailure("ZIP member sizes or checksums disagree.");
    let name: string;
    try {
      name = utf8.decode(raw);
    } catch {
      return archiveFailure("Unsupported ZIP filename encoding.");
    }
    const directory = name.endsWith("/");
    const normalized = normalizeRepoPath(name);
    const mode = (u32(pos + 38) >>> 16) & 0xf000;
    let exclusion = normalized.safe ? undefined : normalized.reason;
    if (mode && mode !== 0x8000 && mode !== 0x4000)
      exclusion = "Links and special files are excluded.";
    if (normalized.safe && names.has(normalized.normalized))
      archiveFailure("Duplicate normalized ZIP path.");
    if (normalized.safe) names.add(normalized.normalized);
    total += size;
    if (total > Math.min(options.maxDecompressedBytes, 256 * 1024 * 1024))
      archiveFailure("ZIP exceeds decompressed byte limit.");
    ranges.push({ start: local, end: dataEnd });
    members.push({
      name,
      path: normalized.normalized,
      exclusion,
      directory,
      offset,
      compressed,
      size,
      method,
      crc,
    });
    pos = next;
  }
  if (pos !== end) archiveFailure("ZIP central directory has extra records.");
  ranges.sort((a, b) => a.start - b.start);
  if (ranges.some((r, i) => i > 0 && ranges[i - 1].end > r.start))
    archiveFailure("Overlapping ZIP entries.");
  return members;
}
