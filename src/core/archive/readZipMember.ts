import { crc32 } from "../binary/crc32";
import { archiveFailure, type ZipMember } from "./zipDirectory";
import { checkCancellation, OperationError } from "../diagnostics/operationError";

export async function readZipMember(
  bytes: Uint8Array | Blob,
  member: ZipMember,
  signal?: AbortSignal,
): Promise<Uint8Array> {
  checkCancellation(signal);
  const end = member.offset + member.compressed;
  const input =
    bytes instanceof Blob ? bytes.slice(member.offset, end) : bytes.subarray(member.offset, end);
  let output: Uint8Array =
    member.method === 8
      ? new Uint8Array(member.size)
      : input instanceof Blob
        ? new Uint8Array(await input.arrayBuffer())
        : input;
  checkCancellation(signal);
  if (member.method === 8) {
    let written = 0;
    let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
    try {
      const stream = (
        input instanceof Blob
          ? input.stream()
          : new ReadableStream<Uint8Array<ArrayBuffer>>({
              start(c) {
                c.enqueue(new Uint8Array(input));
                c.close();
              },
            })
      ).pipeThrough(new DecompressionStream("deflate-raw"));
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
  if (crc32(output) !== member.crc) archiveFailure("ZIP member checksum mismatch.");
  return output;
}
