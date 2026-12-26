// Interval partitioning. A track can be reused only after its previous
// occupant ends. Parallel spans cannot silently fall back onto one lane.
type Entry = { stop: number; slot: number };
export class Tracks {
  private heap: Entry[] = [];
  get size() {
    return this.heap.length;
  }
  available(start: number) {
    return !this.size || this.heap[0].stop < start;
  }
  claim(start: number, stop: number) {
    const h = this.heap;
    if (this.size && this.available(start)) {
      const entry = h[0];
      entry.stop = stop;
      let i = 0;
      while (i * 2 + 1 < h.length) {
        let j = i * 2 + 1;
        if (j + 1 < h.length && h[j + 1].stop < h[j].stop) j++;
        if (h[j].stop >= stop) break;
        h[i] = h[j];
        i = j;
      }
      h[i] = entry;
      return entry.slot;
    }
    let i = this.size;
    const entry = { stop, slot: i };
    while (i > 0 && h[(i - 1) >> 1].stop > stop) {
      h[i] = h[(i - 1) >> 1];
      i = (i - 1) >> 1;
    }
    h[i] = entry;
    return entry.slot;
  }
}
export type Slot = { tracks: Tracks; slot: number };
export function coordinate({ tracks, slot }: Slot, room: number, step: number) {
  return (slot - (tracks.size - 1) / 2) * Math.min(step, room / Math.max(1, tracks.size - 1));
}
