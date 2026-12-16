import JSZip from "jszip";
import type { ProjectGraph } from "../../contracts/types";
import { MAX_SNAPSHOT_BYTES } from "../../contracts/validateGraph";
import { snapshotPayload } from "../snapshot";
import { validateRetainedSource } from "../sourceValidation";
import { encodeSnapshot } from "../json";
import { verifyContents, type Manifest } from "./manifest";
export const bundleMime = "application/vnd.repograph+zip";
export async function createBundle(graph: ProjectGraph, includeSource = false): Promise<Blob> {
  const payload = snapshotPayload(graph, includeSource);
  const manifest: Manifest = {
    format: "RepoGraph",
    version: 1,
    schemaVersion: payload.schemaVersion,
    mode: includeSource === true ? "source" : "analysis",
    sourceCount: Object.keys(payload.sourceContents).length,
  };
  verifyContents(manifest, payload);
  validateRetainedSource(payload);
  const header = JSON.stringify(manifest),
    body = encodeSnapshot(payload);
  if (new Blob([header, body]).size + 512 > MAX_SNAPSHOT_BYTES)
    throw new Error(
      "Snapshot exceeds 64 MiB with its manifest. Omit source or import a smaller project.",
    );
  const zip = new JSZip();
  zip.file("manifest.json", header);
  zip.file("graph.json", body);
  const blob = await zip.generateAsync({
    type: "blob",
    compression: "STORE",
    mimeType: bundleMime,
  });
  if (blob.size > MAX_SNAPSHOT_BYTES) throw new Error("Snapshot archive exceeds 64 MiB.");
  return blob;
}
