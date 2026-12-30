import { maxDownloadBytes } from "./limits";
import { OperationError } from "../diagnostics/operationError";
const urls = new Set<string>();
export function revokeDownloads() {
  for (const url of urls) URL.revokeObjectURL(url);
  urls.clear();
}
export function triggerBrowserDownload(
  filename: string,
  content: string | Blob,
  mimeType: string,
): void {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType });
  if (blob.size > maxDownloadBytes)
    throw new OperationError(
      "export",
      "Download exceeds 64 MiB.",
      "Reduce the project size or omit source text.",
    );
  const url = URL.createObjectURL(blob);
  urls.add(url);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  try {
    a.click();
  } finally {
    a.remove();
    setTimeout(() => {
      urls.delete(url);
      URL.revokeObjectURL(url);
    }, 1500);
  }
}
