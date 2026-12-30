import { readZipMember } from "./readZipMember";
import type { ZipMember } from "./zipDirectory";
import type { ZipInput } from "./ranges";
import { checkCancellation } from "../diagnostics/operationError";

type Entry = { packed: Uint8Array; body: Uint8Array; crc: number };
// Private to an analysis worker, never part of graph data or restored snapshots.
// Only entries with exactly equal compressed bytes and the same size and CRC can hit.
export class MemberCache {
  private entries = new Map<string, Entry>();
  begin(source: ZipInput) {
    const previous = this.entries;
    const next = new Map<string, Entry>();
    this.entries = next;
    let budget = 4 * 1024 ** 2;
    return async (bytes: ZipInput, item: ZipMember, signal?: AbortSignal) => {
      checkCancellation(signal);
      const size = item.size + item.compressed;
      if (
        source !== bytes ||
        !(bytes instanceof Uint8Array) ||
        item.method !== 8 ||
        size > 128 * 1024 ||
        size > budget ||
        next.size >= 4096
      )
        return readZipMember(bytes, item, signal);
      budget -= size;
      const packed = bytes.subarray(item.offset, item.offset + item.compressed);
      const old = previous.get(item.path);
      if (
        old &&
        old.body.length === item.size &&
        old.crc === item.crc &&
        old.packed.length === packed.length &&
        packed.every((b, i) => old.packed[i] === b)
      ) {
        next.set(item.path, old);
        return old.body;
      }
      const body = await readZipMember(bytes, item, signal);
      next.set(item.path, { packed: new Uint8Array(packed), body, crc: item.crc });
      return body;
    };
  }
}
