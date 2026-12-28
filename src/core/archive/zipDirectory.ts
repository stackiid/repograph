import {
  rangeReader,
  dataView,
  lengthOf,
  directoryLimit,
  localLimit,
  type ZipInput,
} from "./ranges";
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
export async function inspectZip(
  bytes: ZipInput,
  options: AnalysisOptions,
  signal?: AbortSignal,
  declaredLimit = directoryLimit,
): Promise<ZipMember[]> {
  if (!validOptions(options)) archiveFailure("Invalid analysis resource limits.");
  const length = lengthOf(bytes);
  if (length > Math.min(options.maxArchiveBytes, localLimit))
    archiveFailure(
      "Archive exceeds its compressed size limit. Check the local ZIP limit in Settings (up to 1 GB).",
    );
  if (length < 22) archiveFailure("Missing ZIP end record.");
  const central = rangeReader(bytes, signal),
    headers = rangeReader(bytes, signal);
  const first = Math.max(0, length - 65557);
  const tail = dataView(await central(first, length - first));
  let at = length - first - 22;
  while (at >= 0 && (tail.u32(at) !== 0x06054b50 || first + at + 22 + tail.u16(at + 20) !== length))
    at--;
  if (at < 0) archiveFailure("Missing ZIP end record.");
  const end = first + at,
    count = tail.u16(at + 10),
    start = tail.u32(at + 16);
  if (
    tail.u16(at + 4) ||
    tail.u16(at + 6) ||
    tail.u16(at + 8) !== count ||
    count > 20000 ||
    start + tail.u32(at + 12) !== end
  )
    archiveFailure("Invalid or unsupported ZIP directory, or more than 20,000 entries.");
  let nameBytes = 0;
  const names = new Set<string>();
  const members: ZipMember[] = [];
  const ranges: { start: number; end: number }[] = [];
  let total = 0;
  let pos = start;
  for (let i = 0; i < count; i++) {
    if (pos + 46 > end) archiveFailure("Invalid ZIP central header.");
    const entry = dataView(await central(pos, 46));
    const u16 = (n: number) => entry.u16(n - pos),
      u32 = (n: number) => entry.u32(n - pos);
    if (u32(pos) !== 0x02014b50) archiveFailure("Invalid ZIP central header.");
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
      (nameBytes += nameLength) > 16 * 1024 ** 2 ||
      u16(pos + 34) !== 0
    )
      archiveFailure("ZIP member has an invalid header offset.");
    if (flags & ~0x080e || ![0, 8].includes(method) || (method === 0 && size !== compressed))
      archiveFailure("Unsupported ZIP encoding, encryption or compression.");
    if (local + 30 + nameLength > start) archiveFailure("Invalid ZIP local header.");
    const head = await headers(local, 30 + nameLength);
    const h = dataView(head);
    if (
      h.u32(0) !== 0x04034b50 ||
      h.u16(6) !== flags ||
      h.u16(8) !== method ||
      h.u16(26) !== nameLength
    )
      archiveFailure("Inconsistent ZIP local header.");
    const offset = local + 30 + nameLength + h.u16(28);
    let dataEnd = offset + compressed;
    if (dataEnd > start) archiveFailure("Truncated ZIP member.");
    const raw = await central(pos + 46, nameLength);
    if (!raw.every((b, j) => b === head[30 + j])) archiveFailure("ZIP member names disagree.");
    if (flags & 8) {
      const descriptor = dataView(await headers(dataEnd, 16));
      const n = descriptor.u32(0) === 0x08074b50 ? 4 : 0;
      if (
        dataEnd + n + 12 > start ||
        descriptor.u32(n) !== crc ||
        descriptor.u32(n + 4) !== compressed ||
        descriptor.u32(n + 8) !== size
      )
        archiveFailure("Invalid ZIP data descriptor.");
      dataEnd += n + 12;
    } else if (h.u32(14) !== crc || h.u32(18) !== compressed || h.u32(22) !== size)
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
    if (total > Math.min(directoryLimit, declaredLimit))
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
