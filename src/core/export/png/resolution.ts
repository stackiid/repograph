export const pngEdges = [4096, 8192, 12288, 16384] as const;
export type PngEdge = (typeof pngEdges)[number];
export interface Size {
  width: number;
  height: number;
}
export function pixelSize({ width, height }: Size, longEdge: PngEdge): Size {
  if (!pngEdges.includes(longEdge) || ![width, height].every((n) => Number.isFinite(n) && n > 0))
    throw new Error("Invalid PNG dimensions. Choose a listed resolution.");
  const scale = longEdge / Math.max(width, height);
  const result = { width: Math.round(width * scale), height: Math.round(height * scale) };
  checkPixels(result);
  return result;
}
export function checkPixels(size: Size) {
  if (![size.width, size.height].every((n) => Number.isInteger(n) && n > 0 && n <= 16384))
    throw new Error("PNG dimensions must be between 1 and 16,384 pixels.");
}
