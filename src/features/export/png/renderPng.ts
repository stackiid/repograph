import { encodePng, rowCount } from "@/core/export/png/encode";
import { pixelSize, type PngEdge } from "@/core/export/png/resolution";
import type { planPoster } from "@/core/export/png/poster";

// Accept only a poster built from validated presentation options and escaped graph fields.
export async function renderPng(
  poster: ReturnType<typeof planPoster>,
  edge: PngEdge,
  created: string,
  signal: AbortSignal,
  progress: (message: string) => void,
) {
  signal.throwIfAborted();
  const size = pixelSize(poster.size, edge);
  const image = new Image(),
    canvas = document.createElement("canvas");
  const url = URL.createObjectURL(new Blob([poster.svg(created, size)], { type: "image/svg+xml" }));
  const stop = () => image.removeAttribute("src");
  signal.addEventListener("abort", stop, { once: true });
  try {
    image.src = url;
    try {
      await image.decode();
    } catch {
      signal.throwIfAborted();
      throw new Error("PNG artwork could not load. Reduce the selection or use SVG.");
    }
    signal.throwIfAborted();
    canvas.width = size.width;
    canvas.height = Math.min(rowCount(size.width), size.height);
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx || image.naturalWidth !== size.width || image.naturalHeight !== size.height)
      throw new Error("Cannot render at this resolution. Choose a smaller PNG or use SVG.");
    return await encodePng(
      size,
      created,
      (y, rows) => {
        try {
          ctx.clearRect(0, 0, size.width, canvas.height);
          // The SVG has final pixel dimensions. Each strip uses the same integer origin.
          ctx.drawImage(image, 0, -y);
          if (ctx.isContextLost?.()) throw new Error("Canvas unavailable.");
          return ctx.getImageData(0, 0, size.width, rows).data;
        } catch {
          throw new Error("PNG rendering failed. Choose a smaller resolution or use SVG.");
        }
      },
      signal,
      (percent) =>
        progress(percent < 100 ? "Rendering PNG · " + percent + "%" : "Finishing PNG..."),
    );
  } finally {
    signal.removeEventListener("abort", stop);
    stop();
    URL.revokeObjectURL(url);
    canvas.width = canvas.height = 0;
  }
}
