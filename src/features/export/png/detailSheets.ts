import JSZip from "jszip";
import { detailPlan } from "@/core/export/png/details";
import { maxDownloadBytes } from "@/core/export/limits";
import { planPoster, type PosterInput } from "@/core/export/png/poster";
import { renderPng } from "./renderPng";

// Render one strip-based page at a time. Keep compressed bytes only between
// pages. Apply the same memory guard as any other local download.
export async function detailSheets(
  input: PosterInput,
  created: string,
  signal: AbortSignal,
  progress: (s: string) => void,
) {
  const { pages, index } = detailPlan(input.files, input.edges);
  const zip = new JSZip();
  const description = JSON.stringify({ created, ...index }, null, 2);
  let bytes = new Blob([description]).size;
  zip.file("INDEX.json", description);
  for (const page of pages) {
    signal.throwIfAborted();
    const poster = planPoster({
      ...input,
      layout: "hierarchical",
      style: { ...input.style, labels: "details" },
      files: page.files,
      edges: page.edges,
      scope: `Detail ${page.number} of ${pages.length}`,
    });
    const blob = await renderPng(poster, 4096, created, signal, (message) =>
      progress(`Page ${page.number} of ${pages.length} · ${message}`),
    );
    bytes += blob.size;
    if (bytes > maxDownloadBytes)
      throw new Error("Detail pages exceed 64 MiB. Export a smaller selection.");
    zip.file(
      "Map-" + String(page.number).padStart(2, "0") + ".png",
      new Uint8Array(await blob.arrayBuffer()),
    );
  }
  signal.throwIfAborted();
  progress("Packing detail pages…");
  const result = await zip.generateAsync({ type: "blob", compression: "STORE" }, () =>
    signal.throwIfAborted(),
  );
  if (result.size > maxDownloadBytes)
    throw new Error("Detail pages exceed 64 MiB. Export a smaller selection.");
  return result;
}
