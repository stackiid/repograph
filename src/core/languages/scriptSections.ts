// Keep UTF-16 offsets for Babel diagnostics, exports and the source viewer.
interface ScriptRange {
  start: number;
  end: number;
  language: "javascript" | "typescript" | "jsx" | "tsx";
}
export function scriptRanges(path: string, source: string | null) {
  if (!source || !/\.(vue|svelte|astro)$/i.test(path)) return [];
  const ranges: ScriptRange[] = [];
  if (/\.astro$/i.test(path)) {
    const fence = /^\uFEFF?---[ \t]*\r?\n/.exec(source);
    if (!fence) return ranges;
    const end = /^---[ \t]*\r?$/gm;
    end.lastIndex = fence[0].length;
    const match = end.exec(source);
    if (match) ranges.push({ start: fence[0].length, end: match.index, language: "typescript" });
    return ranges;
  }
  const open = /<!--[\s\S]*?-->|<script\b([^>]*)>/gi;
  const close = /<\/script\s*>/gi;
  let m;
  while ((m = open.exec(source))) {
    if (m[1] === undefined) continue;
    close.lastIndex = open.lastIndex;
    const last = close.exec(source);
    if (!last) break;
    const tag = m[1];
    const lang = /(?:^|\s)lang\s*=\s*["']?([\w-]+)/i.exec(tag)?.[1].toLowerCase() ?? "js";
    if (
      ["js", "ts", "jsx", "tsx", "javascript", "typescript"].includes(lang) &&
      !/\b(?:src\s*=|type\s*=\s*["']application\/)/i.test(tag)
    ) {
      ranges.push({
        start: open.lastIndex,
        end: last.index,
        language:
          lang === "tsx" || lang === "jsx"
            ? lang
            : lang === "ts" || lang === "typescript"
              ? "typescript"
              : "javascript",
      });
    }
    open.lastIndex = close.lastIndex;
  }
  return ranges;
}
export function sectionLanguage(path: string, text: string | null) {
  const parts = scriptRanges(path, text);
  return (
    parts.find((r) => r.language === "tsx")?.language ??
    parts.find((r) => r.language === "typescript")?.language ??
    parts[0]?.language
  );
}
export function scriptSource(path: string, text: string) {
  const sections = scriptRanges(path, text);
  if (!sections.length) return text;
  const mask = (s: string) => s.replace(/[^\n\r\u2028\u2029]/g, " ");
  let result = "",
    index = 0;
  for (const section of sections) {
    result += mask(text.slice(index, section.start)) + text.slice(section.start, section.end);
    index = section.end;
  }
  return result + mask(text.slice(index));
}
