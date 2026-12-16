import type { LanguageId } from "@/core/contracts/types";
// Lexical accents are line-local. Everything, including markup, remains a React text child.
const words = new Set(
  "abstract async await boolean break case catch class const continue def default defer do else enum export extends false finally for from func function go if implements import in instanceof interface let new None null package pass private public raise return static string struct super switch this throw true try type undefined var void while yield".split(
    " ",
  ),
);
export function highlight(line: string, language: LanguageId) {
  const parts: { text: string; kind: string }[] = [];
  if (line.length > 2048) return [{ text: line, kind: "plain" }];
  let i = 0;
  const python = language === "python";
  const tokens = python
    ? /#.*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[A-Za-z_$][\w$]*|\d+(?:\.\d+)?/g
    : /\/\/.*|\/\*.*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[\x60][^\x60]*[\x60]|[A-Za-z_$][\w$]*|\d+(?:\.\d+)?/g;
  for (const m of line.matchAll(tokens)) {
    const v = m[0];
    const kind = /^[#/]/.test(v)
      ? "comment"
      : /^['"\x60]/.test(v)
        ? "literal"
        : /^\d/.test(v)
          ? "number"
          : words.has(v)
            ? "keyword"
            : "";
    if (!kind) continue;
    if (m.index > i) parts.push({ text: line.slice(i, m.index), kind: "plain" });
    parts.push({ text: v, kind });
    i = m.index + v.length;
    if (parts.length >= 96) break;
  }
  if (i < line.length) parts.push({ text: line.slice(i), kind: "plain" });
  return parts;
}
export function HighlightedLine({ line, language }: { line: string; language: LanguageId }) {
  return (
    <pre>
      {highlight(line, language).map((part, index) => (
        <span key={index} className={"syntax-" + part.kind}>
          {part.text}
        </span>
      ))}
    </pre>
  );
}
