export const MiB = 1024 * 1024;
export const maxDownloadBytes = 64 * MiB;
export const svgLimits = { files: 2500, edges: 9000, bytes: 6 * MiB };
export function boundedText(content: string, max: number, format: string) {
  if (content.length > max || new Blob([content]).size > max)
    throw new Error(
      format + " exceeds " + max / MiB + " MiB. Reduce the selection or project size.",
    );
  return content;
}
export function clip(text: string, limit: number) {
  return text.length <= limit
    ? text
    : text.slice(0, limit - 1).replace(/[\ud800-\udbff]$/, "") + "…";
}
