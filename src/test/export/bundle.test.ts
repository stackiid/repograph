import { expect, it } from "vitest";
import JSZip from "jszip";
import { project } from "../languages/project";
import legacy from "../fixtures/legacy-v1.json";
import { createBundle } from "../../core/export/bundle/create";
import { openBundle, openSnapshotFile } from "../../core/export/bundle/open";
import { compareRequest } from "../../core/comparison/job";
import { snapshotPayload } from "../../core/export/snapshot";
import { MAX_SNAPSHOT_BYTES } from "../../core/contracts/validateGraph";
async function zip(value: unknown, fields: object = {}, extra = "") {
  const z = new JSZip();
  z.file(
    "manifest.json",
    JSON.stringify({
      format: "RepoGraph",
      version: 1,
      schemaVersion: "1.2.0",
      mode: "analysis",
      sourceCount: 0,
      ...fields,
    }),
  );
  z.file("graph.json", JSON.stringify(value));
  if (extra) z.file(extra, "x", { createFolders: false });
  return z.generateAsync({ type: "uint8array" });
}
it("opens analysis and explicit source archives through import and comparison", async () => {
  const g = await project({ "a.ts": "import './b'; // SECRET_LINE", "b.ts": "" });
  for (const include of [false, true]) {
    const blob = await createBundle(g, include);
    expect((await blob.text()).includes("SECRET_LINE")).toBe(include);
    const file = new File([blob], "graph.repograph");
    const result = await openSnapshotFile(file);
    expect(result.graph.sourceContents).toEqual(include ? g.sourceContents : {});
    expect(result.graph.sourceKind).toBe("snapshot-import");
    expect((await compareRequest({ version: 1, before: g, after: file })).files.changed).toEqual(
      [],
    );
  }
  await expect(createBundle(snapshotPayload(g), true)).rejects.toThrow(/incomplete/);
});
it("honors legacy migration and refuses unrecognized or inconsistent schema versions", async () => {
  const old = await zip(legacy, { schemaVersion: "1.0.0", mode: "source", sourceCount: 2 });
  expect((await openBundle(old)).graph.schemaVersion).toBe("1.2.0");
  for (const patch of [
    { version: 99 },
    { schemaVersion: "2.0.0" },
    { unexpected: true },
    { schemaVersion: "1.1.0" },
  ])
    await expect(openBundle(await zip(legacy, patch))).rejects.toThrow();
});
it("rejects hidden source, traversal, unexpected members, corrupted content and foreign paths", async () => {
  const g = await project({ "a.ts": "import './b'", "b.ts": "" });
  await expect(openBundle(await zip(g, { sourceCount: 2 }))).rejects.toThrow(/Analysis-only/);
  await expect(openBundle(await zip({ ...g, sourceContents: {} }))).rejects.toThrow(/statement/);
  const clean = snapshotPayload(g);
  for (const extra of ["notes.txt", "../escape", "/root", "nested/graph.json"]) {
    await expect(openBundle(await zip(clean, {}, extra))).rejects.toThrow();
  }
  await expect(
    openBundle(
      await zip(
        { ...clean, sourceContents: { "../x": "bad" } },
        { mode: "source", sourceCount: 1 },
      ),
    ),
  ).rejects.toThrow();
  const raw = await zip(clean);
  raw[46] ^= 1;
  await expect(openBundle(raw)).rejects.toThrow(/checksum/);
});
it("rejects excessive declared expansion, oversized files, invalid UTF-8 and cancelled reads", async () => {
  const g = await project({ "a.ts": "" });
  const bytes = await zip(snapshotPayload(g));
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const central = view.getUint32(bytes.length - 6, true);
  view.setUint16(8, 8, true);
  view.setUint16(central + 10, 8, true);
  view.setUint32(22, MAX_SNAPSHOT_BYTES + 1, true);
  view.setUint32(central + 24, MAX_SNAPSHOT_BYTES + 1, true);
  await expect(openBundle(bytes)).rejects.toThrow(/decompressed/);
  const file = new File([new Uint8Array([255])], "test.json");
  await expect(openSnapshotFile(file)).rejects.toThrow(/UTF-8/);
  Object.defineProperty(file, "size", { value: MAX_SNAPSHOT_BYTES + 1 });
  await expect(openSnapshotFile(file)).rejects.toThrow(/64 MiB/);
  const c = new AbortController();
  c.abort();
  await expect(openSnapshotFile(file, c.signal)).rejects.toMatchObject({ name: "AbortError" });
});
