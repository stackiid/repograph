import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import { DEFAULT_ANALYSIS_OPTIONS as defaults } from "../core/contracts/types";
import { extractZipArchive } from "../core/archive/zipReader";
import { normalizeRepoPath } from "../core/archive/pathUtils";

function generate(zip: JSZip, compressed = false) {
  return zip.generateAsync({
    type: "uint8array",
    compression: compressed ? "DEFLATE" : "STORE",
    platform: "UNIX",
    streamFiles: compressed,
  });
}
describe("ZIP admission and extraction limits", () => {
  it.each([
    "/absolute",
    "\\\\server\\share",
    "C:/drive",
    "./C:/drive",
    "../parent",
    "a/../b",
    Array(70).fill("deep").join("/"),
  ])("rejects non-repository path %s", (path) => expect(normalizeRepoPath(path).safe).toBe(false));
  it.each([false, true])(
    "reads UTF-8 and exact byte boundaries (deflate=%s)",
    async (compressed) => {
      const zip = new JSZip();
      zip.file("src/é.ts", "1234");
      const bytes = await generate(zip, compressed);
      const result = await extractZipArchive(bytes, {
        ...defaults,
        maxArchiveBytes: bytes.length,
        maxSingleFileBytes: 4,
        maxDecompressedBytes: 4,
        maxFileCount: 1,
      });
      expect(result.files).toEqual([{ path: "src/é.ts", sizeBytes: 4, content: "1234" }]);
      await expect(
        extractZipArchive(bytes, { ...defaults, maxArchiveBytes: bytes.length - 1 }),
      ).rejects.toThrow();
      await expect(
        extractZipArchive(bytes, { ...defaults, maxDecompressedBytes: 3 }),
      ).rejects.toThrow();
      expect(
        (await extractZipArchive(bytes, { ...defaults, maxSingleFileBytes: 3 })).files[0].content,
      ).toBeNull();
    },
  );
  it("omits binary, ignored, links and files beyond the retained file count", async () => {
    const zip = new JSZip();
    zip.file("binary.txt", new Uint8Array([1, 0, 2]));
    zip.file("sym", "target", { unixPermissions: 0o120777 });
    zip.file("node_modules/mod.js", "ignored");
    zip.file("a.ts", "one");
    zip.file("b.ts", "two");
    const result = await extractZipArchive(await generate(zip), { ...defaults, maxFileCount: 1 });
    expect(result.files.map((f) => f.path)).toEqual(["a.ts"]);
    expect(result.excludedEntries.map((f) => f.reason)).toEqual(
      expect.arrayContaining([
        "ignored-directory",
        "binary-file",
        "unsafe-path",
        "file-limit-reached",
      ]),
    );
  });
  it("rejects duplicate normalized names, invalid limits and truncated archives", async () => {
    const zip = new JSZip();
    zip.file("a.ts", "a");
    zip.file("./a.ts", "b", { createFolders: false });
    await expect(extractZipArchive(await generate(zip), defaults)).rejects.toThrow(/duplicate/i);
    const bytes = await generate(new JSZip().file("a.ts", "a"));
    await expect(
      extractZipArchive(bytes.subarray(0, bytes.length - 4), defaults),
    ).rejects.toThrow();
    await expect(
      extractZipArchive(bytes, { ...defaults, maxSingleFileBytes: NaN }),
    ).rejects.toThrow();
    await expect(extractZipArchive(new Uint8Array(), defaults)).rejects.toThrow();
  });
  it("rejects overrun, bad checksum and mismatched local names", async () => {
    const bytes = await new JSZip()
      .file("safe.ts", "abc".repeat(100000))
      .generateAsync({ type: "uint8array", compression: "DEFLATE" });
    const copy = bytes.slice();
    copy[30] ^= 1;
    await expect(extractZipArchive(copy, defaults)).rejects.toThrow(/names/);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const directory = view.getUint32(bytes.byteLength - 6, true);
    view.setUint32(14, 0, true);
    view.setUint32(directory + 16, 0, true);
    await expect(extractZipArchive(bytes, defaults)).rejects.toThrow(/checksum/);
    view.setUint32(22, 1, true);
    view.setUint32(directory + 24, 1, true);
    await expect(extractZipArchive(bytes, defaults)).rejects.toThrow(/declared size/);
  });
  it("aborts a cancelled extraction", async () => {
    await expect(
      extractZipArchive(new Uint8Array(), defaults, undefined, AbortSignal.abort()),
    ).rejects.toMatchObject({ name: "AbortError" });
  });
});
