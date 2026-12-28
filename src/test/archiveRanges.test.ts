import JSZip from "jszip";
import { it, expect } from "vitest";
import { extractZipArchive } from "../core/archive/zipReader";
import { DEFAULT_ANALYSIS_OPTIONS as options } from "../core/contracts/types";
import { inspectZip } from "../core/archive/zipDirectory";
import { zipScope } from "../core/archive/zipScope";

it("reads stored and deflated files from bounded windows without materializing the whole file", async () => {
  const zip = new JSZip()
    .file("first.py", "x=4", { compression: "DEFLATE" })
    .file("media.mp4", new Uint8Array(910000))
    .file("last.py", "from first import x");
  const bytes = await zip.generateAsync({ type: "arraybuffer", streamFiles: true });
  const sizes: number[] = [];
  class Probe extends Blob {
    override arrayBuffer(): Promise<ArrayBuffer> {
      throw new Error("Full input read");
    }
    override slice(start?: number, end?: number) {
      const piece = super.slice(start, end);
      sizes.push(piece.size);
      return piece;
    }
  }
  const input = new Probe([bytes]);
  const estimate = zipScope(await inspectZip(input, options), options);
  expect(estimate.ignored).toBe(1);
  expect((await extractZipArchive(input, options)).files.map((f) => f.content)).toEqual([
    "x=4",
    "from first import x",
  ]);
  expect(Math.max(...sizes)).toBeLessThanOrEqual(131072);
  expect(sizes.reduce((a, b) => a + b, 0)).toBeLessThan(bytes.byteLength);
});
it("rejects excessive aggregate output before inflating any member", async () => {
  const buffer = await new JSZip()
    .file("z.mp4", "a", { compression: "DEFLATE" })
    .file("x.py", "a", { compression: "DEFLATE" })
    .generateAsync({ type: "arraybuffer" });
  const d = new DataView(buffer);
  let pos = d.getUint32(buffer.byteLength - 6, true);
  for (let i = 0; i < 2; i++) {
    const local = d.getUint32(pos + 42, true);
    d.setUint32(local + 22, 3000000000, true);
    d.setUint32(pos + 24, 3000000000, true);
    pos +=
      46 + d.getUint16(pos + 28, true) + d.getUint16(pos + 30, true) + d.getUint16(pos + 32, true);
  }
  await expect(extractZipArchive(new Blob([buffer]), options)).rejects.toThrow(/decompressed/);
});
it("reports a limited analysis and aborts mid-read", async () => {
  const file = await new JSZip()
    .file("a.py", "a=1")
    .file("b.py", "b=2")
    .generateAsync({ type: "blob" });
  const opts = { ...options, maxDecompressedBytes: 4 };
  expect(zipScope(await inspectZip(file, opts), opts).omitted).toBe(1);
  expect((await extractZipArchive(file, opts)).diagnostics[0].id).toBe("partial-zip");
  const controller = new AbortController();
  await expect(
    extractZipArchive(
      file,
      options,
      (e) => {
        if (e.stage === "filtering-files") controller.abort();
      },
      controller.signal,
    ),
  ).rejects.toMatchObject({ name: "AbortError" });
});
it("reviews ZIPs with private scanner exclusions without mixing them into archive settings", async () => {
  const { reviewZip } = await import("../features/project-import/reviewZip");
  const zip = await new JSZip()
    .file("main.py", "import requests")
    .generateAsync({ type: "arraybuffer" });
  const file = new File([zip], "scoped.zip");
  expect(
    await reviewZip(
      file,
      { ...options, scanExclusions: ["test/"] },
      new AbortController().signal,
      async () => false,
    ),
  ).toBe(true);
});
