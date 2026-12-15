// Normalize by the maximum possible directed degree in this inventory.
export function degreeCentrality(incoming: number, outgoing: number, size: number) {
  return size < 2 ? 0 : Number(((incoming + outgoing) / (2 * (size - 1))).toFixed(6));
}
