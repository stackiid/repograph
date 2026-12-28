import { DEFAULT_ANALYSIS_OPTIONS } from "../../contracts/types";
import { MAX_SNAPSHOT_BYTES } from "../../contracts/validateGraph";
import { inspectZip } from "../../archive/zipDirectory";
import { readZipMember } from "../../archive/readZipMember";
import { checkCancellation } from "../../diagnostics/operationError";
import { readSnapshot } from "../snapshot";
import { parseSnapshotObject } from "../json";
import { validManifest, verifyContents } from "./manifest";
function utf8(bytes: Uint8Array) {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Error("Invalid snapshot encoding. Use UTF-8 JSON.");
  }
}
export async function openBundle(bytes: Uint8Array, signal?: AbortSignal) {
  checkCancellation(signal);
  if (bytes.length > MAX_SNAPSHOT_BYTES) throw new Error("Snapshot archive exceeds 64 MiB.");
  const members = await inspectZip(
    bytes,
    {
      ...DEFAULT_ANALYSIS_OPTIONS,
      maxDecompressedBytes: MAX_SNAPSHOT_BYTES,
    },
    signal,
    MAX_SNAPSHOT_BYTES,
  );
  const header = members.find((m) => m.name === "manifest.json"),
    body = members.find((m) => m.name === "graph.json");
  if (
    members.length !== 2 ||
    !header ||
    !body ||
    header.size > 4096 ||
    members.some((m) => m.exclusion || m.name !== m.path || m.directory)
  )
    throw new Error("Invalid snapshot archive. Only manifest.json and graph.json are allowed.");
  const m = parseSnapshotObject(utf8(await readZipMember(bytes, header, signal)));
  if (!validManifest(m))
    throw new Error("Invalid snapshot manifest or unsupported container version.");
  const result = readSnapshot(utf8(await readZipMember(bytes, body, signal)));
  if (m.schemaVersion !== result.version) throw new Error("Snapshot schema versions disagree.");
  verifyContents(m, result.graph);
  checkCancellation(signal);
  return result;
}
export async function openSnapshotFile(file: File, signal?: AbortSignal) {
  checkCancellation(signal);
  if (file.size > MAX_SNAPSHOT_BYTES) throw new Error("Snapshot exceeds 64 MiB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  checkCancellation(signal);
  if (file.name.toLowerCase().endsWith(".repograph")) return openBundle(bytes, signal);
  return readSnapshot(utf8(bytes));
}
