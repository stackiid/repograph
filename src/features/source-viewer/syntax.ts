import { parser as javascript } from "@lezer/javascript";
import { parser as css } from "@lezer/css";
import { parser as markup, configureNesting } from "@lezer/html";
import { parser as json } from "@lezer/json";
import { parser as markdown } from "@lezer/markdown";
import { parser as python } from "@lezer/python";
import { parser as java } from "@lezer/java";
import { parser as go } from "@lezer/go";
import type { Parser } from "@lezer/common";
import { highlightTree, tagHighlighter, tags as t } from "@lezer/highlight";
import type { LanguageId } from "@/core/contracts/types";

import { rulesFor } from "@/core/languages/catalog";
import { lexer } from "@/core/languages/lexer";
const html = markup.configure({
  wrap: configureNesting([
    {
      tag: "script",
      attrs: (a) => ["application/json", "application/ld+json", "importmap"].includes(a.type),
      parser: json,
    },
    { tag: "script", parser: javascript },
    { tag: "style", parser: css },
  ]),
});
const grammars: Partial<Record<LanguageId, Parser>> = {
  javascript,
  typescript: javascript.configure({ dialect: "ts" }),
  jsx: javascript.configure({ dialect: "jsx" }),
  tsx: javascript.configure({ dialect: "jsx ts" }),
  python,
  java,
  go,
  markdown,
  css,
  html,
  json,
};
const palette = tagHighlighter([
  { tag: t.comment, class: "comment" },
  { tag: [t.keyword, t.modifier, t.self, t.null, t.bool, t.atom], class: "keyword" },
  { tag: [t.typeName, t.className, t.namespace, t.heading, t.annotation], class: "type" },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName], class: "call" },
  { tag: [t.number, t.color, t.unit], class: "number" },
  { tag: [t.tagName, t.angleBracket], class: "tag" },
  { tag: [t.attributeName, t.propertyName, t.labelName], class: "property" },
  { tag: [t.literal, t.string, t.attributeValue, t.link, t.regexp, t.monospace], class: "literal" },
  { tag: [t.operator, t.meta, t.bracket, t.punctuation], class: "operator" },
  { tag: [t.variableName, t.name], class: "name" },
]);
export type Part = { text: string; kind: string };
const plain = (text: string): Part[] => [{ text, kind: "plain" }];

// Parse a bounded window of already-masked text. Keep the original strings, including whitespace.
// Cap token spans separately to keep pathological minified files from creating an unbounded DOM.
export function colorRows(lines: string[], language: LanguageId, first = 0): Part[][] {
  const parser = grammars[language];
  const rules = rulesFor(language);
  if (!parser && !rules) return lines.slice(first).map(plain);
  const starts: number[] = [];
  let length = 0;
  const input = lines
    .map((line) => {
      starts.push(length);
      const safe = line.length > 8192 || length + line.length > 131072 ? "" : line;
      length += safe.length + 1;
      return safe;
    })
    .join("\n");
  const result: Part[][] = lines.map(() => []);
  let row = first,
    budget = 4800;
  const ends = starts.slice();
  try {
    const paint = (a: number, b: number, kind: string) => {
      if (!budget) return;
      while (row + 1 < starts.length && starts[row + 1] <= a) row++;
      for (let i = row; i < lines.length && starts[i] < b && budget; i++) {
        const base = starts[i],
          text = lines[i],
          parts = result[i];
        const from = Math.max(ends[i], a) - base,
          to = Math.min(text.length, b - base);
        if (from >= to || text.length > 8192 || parts.length >= 144) continue;
        if (from > ends[i] - base)
          parts.push({ text: text.slice(ends[i] - base, from), kind: "plain" });
        const value = text.slice(from, to);
        const call =
          (kind === "name" || kind === "property") && /^\s*\(/.test(text.slice(to, to + 10));
        parts.push({ text: value, kind: call ? "call" : kind });
        ends[i] = base + to;
        budget--;
      }
    };
    if (parser) highlightTree(parser.parse(input), palette, paint, starts[first], input.length);
    else if (rules) {
      const tokens = lexer(rules);
      input
        .split("\n")
        .forEach((line, i) =>
          tokens.line(
            line,
            i < first ? undefined : (a, b, kind) => paint(starts[i] + a, starts[i] + b, kind),
          ),
        );
    }
  } catch {
    return lines.slice(first).map(plain);
  }
  return result.slice(first).map((parts, n) => {
    const i = first + n;
    if (ends[i] < starts[i] + lines[i].length)
      parts.push({ text: lines[i].slice(ends[i] - starts[i]), kind: "plain" });
    return parts;
  });
}
export function highlight(text: string, language: LanguageId) {
  return colorRows([text], language)[0];
}
