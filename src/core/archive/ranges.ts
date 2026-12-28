import { checkCancellation } from "../diagnostics/operationError";
export type ZipInput = Blob | Uint8Array;
export const lengthOf = (data: ZipInput) => (data instanceof Blob ? data.size : data.byteLength);
export const localLimit = 1_000_000_000;
export const githubLimit = 60 * 1024 * 1024;
export const directoryLimit = 4 * 1024 ** 3;

// Independent cursors for the central directory and local headers. Cache only a
// small sliding window, even when the first and last source files are 1 GB apart.
export function rangeReader(source: ZipInput, signal?: AbortSignal) {
  let start = -1;
  let cache: Uint8Array = new Uint8Array();
  return async (at: number, size: number) => {
    checkCancellation(signal);
    if (at < 0 || size < 0 || size > 131072 || at + size > lengthOf(source))
      throw new Error("Invalid ZIP header range.");
    if (!(source instanceof Blob)) return source.subarray(at, at + size);
    if (start < 0 || at < start || at + size > start + cache.byteLength) {
      start = at;
      cache = new Uint8Array(await source.slice(at, at + 131072).arrayBuffer());
      checkCancellation(signal);
    }
    return cache.subarray(at - start, at - start + size);
  };
}
export function dataView(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    u16: (at: number) => view.getUint16(at, true),
    u32: (at: number) => view.getUint32(at, true),
  };
}
