export function* sourceLines(source: string) {
  const breaks = /\r\n|[\n\r\u2028\u2029]/g;
  let start = 0,
    m: RegExpExecArray | null;
  while ((m = breaks.exec(source)) !== null) {
    yield source.slice(start, m.index);
    start = breaks.lastIndex;
  }
  yield source.slice(start);
}
// Count without allocating an array of source substrings for each file.
export function countSourceLines(text: string) {
  const next = /\r\n|[\n\r\u2028\u2029]/g;
  let count = 1;
  while (next.test(text)) count++;
  return count;
}
