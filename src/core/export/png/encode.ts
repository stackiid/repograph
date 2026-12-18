import { crc32 } from "../../binary/crc32";
import { maxDownloadBytes } from "../limits";
import { checkPixels, type Size } from "./resolution";

const ascii = new TextEncoder();
function chunk(type: string, data: Uint8Array = new Uint8Array()) {
  const block = new Uint8Array(data.length + 12),
    view = new DataView(block.buffer);
  view.setUint32(0, data.length);
  block.set(ascii.encode(type), 4);
  block.set(data, 8);
  view.setUint32(8 + data.length, crc32(block.subarray(4, 8 + data.length)));
  return block;
}
function pair(a: number, b: number, tail: number[]) {
  const data = new Uint8Array(8 + tail.length),
    view = new DataView(data.buffer);
  view.setUint32(0, a);
  view.setUint32(4, b);
  data.set(tail, 8);
  return data;
}

// A strip starts with filter None. Up then keeps identical rows cheap even
// when one RGBA row is wider than DEFLATE's 32 KiB history.
export function scanlines(rgba: Uint8ClampedArray, width: number, rows: number) {
  const stride = 4 * width;
  if (rgba.length !== stride * rows) throw new Error("Incomplete PNG strip.");
  const bytes = new Uint8Array(rows * (stride + 1));
  bytes.set(rgba.subarray(0, stride), 1);
  for (let y = 1; y < rows; y++) {
    const src = y * stride,
      dst = src + y;
    bytes[dst] = 2;
    for (let k = 0; k < stride; k++) bytes[dst + 1 + k] = rgba[src + k] - rgba[src + k - stride];
  }
  return bytes;
}

export type PaintStrip = (top: number, rows: number) => Uint8ClampedArray;
export const rowCount = (width: number) => Math.min(512, Math.floor(1048576 / width));

export async function encodePng(
  size: Size,
  created: string,
  paint: PaintStrip,
  signal: AbortSignal,
  progress: (percent: number) => void,
) {
  checkPixels(size);
  signal.throwIfAborted();
  if (typeof CompressionStream === "undefined")
    throw new Error("PNG compression is unavailable. Use an up-to-date browser or export SVG.");
  const { width, height } = size;
  const blocks = [
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", pair(width, height, [8, 6, 0, 0, 0])),
    chunk("sRGB", new Uint8Array([0])),
    chunk("pHYs", pair(11811, 11811, [1])),
    chunk("tEXt", ascii.encode("Software\0RepoGraph")),
    chunk("tEXt", ascii.encode("Creation Time\0" + new Date(created).toUTCString())),
  ];
  let y = 0,
    length = blocks.reduce((n, b) => n + b.length, 0) + 12;
  const stream = new ReadableStream<Uint8Array<ArrayBuffer>>(
    {
      async pull(controller) {
        // Yield between strips so cancellation and status updates can run.
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
        signal.throwIfAborted();
        const rows = Math.min(rowCount(width), height - y);
        controller.enqueue(scanlines(paint(y, rows), width, rows));
        y += rows;
        progress(Math.floor((100 * y) / height));
        if (y === height) controller.close();
      },
    },
    { highWaterMark: 0 },
  );
  const reader = stream.pipeThrough(new CompressionStream("deflate"), { signal }).getReader();
  try {
    while (true) {
      const { done, value } = await reader.read();
      signal.throwIfAborted();
      if (done) break;
      length += 12 + value.length;
      if (length > maxDownloadBytes) {
        await reader.cancel();
        throw new Error("PNG exceeds 64 MiB. Choose a lower resolution or filter the graph.");
      }
      blocks.push(chunk("IDAT", value));
    }
    blocks.push(chunk("IEND"));
    return new Blob(blocks, { type: "image/png" });
  } finally {
    reader.releaseLock();
  }
}
