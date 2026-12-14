import { archiveFailure, type ZipMember } from "./zipDirectory";
import { checkCancellation, OperationError } from "../diagnostics/operationError";

const crcTable = Uint32Array.from({ length: 256 }, (_, index) => {
  for (let bit = 0; bit < 8; bit++) index = index & 1 ? 0xedb88320 ^ (index >>> 1) : index >>> 1;
  return index >>> 0;
});

export async function readZipMember(
  bytes: Uint8Array,
  member: ZipMember,
  signal?: AbortSignal,
): Promise<Uint8Array> {
  checkCancellation(signal);
  const input = bytes.subarray(member.offset, member.offset + member.compressed);
  let output: Uint8Array = input;
  if (member.method === 8) {
    output = new Uint8Array(member.size);
    let written = 0;
    let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
    try {
      const stream = new Blob([new Uint8Array(input)])
        .stream()
        .pipeThrough(new DecompressionStream("deflate-raw"));
      reader = stream.getReader();
      while (true) {
        checkCancellation(signal);
        const { value, done } = await reader.read();
        if (done) break;
        if (value.length > member.size - written)
          archiveFailure("Expanded ZIP member exceeds declared size.");
        output.set(value, written);
        written += value.length;
      }
      if (written !== member.size) archiveFailure("Incomplete ZIP member.");
    } catch (err) {
      // Preserve the original stream failure if cancelling a failed reader also rejects.
      await reader?.cancel().catch(() => undefined);
      checkCancellation(signal);
      if (err instanceof OperationError) throw err;
      return archiveFailure("Unable to decompress this ZIP member.");
    } finally {
      reader?.releaseLock();
    }
  }
  let crc = 0xffffffff;
  for (const b of output) crc = crcTable[(crc ^ b) & 255] ^ (crc >>> 8);
  if (~crc >>> 0 !== member.crc) archiveFailure("ZIP member checksum mismatch.");
  return output;
}
