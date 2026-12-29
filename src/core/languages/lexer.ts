import type { Rules } from "./profile";
type Paint = (a: number, b: number, kind: string) => void;
const words = new WeakMap<Rules, Set<string>>();
// Keep source coordinates stable. A literal becomes a single quote marker and spaces.
// Consumers may read a literal only by its exact starting position.
export function lexer(rules: Rules) {
  let block = "";
  const token = /[a-zA-Z_$][\w$-]*|\d+(?:\.\d+)?|[=><*+()[\]{}:;,./!&|%-]/y;
  const keywords = words.get(rules) ?? new Set(rules.keywords.toLowerCase().split(/\s+/));
  words.set(rules, keywords);
  return {
    pending: () => block,
    line(text: string, paint?: Paint) {
      let values: Map<number, string> | undefined;
      let code = "",
        start = 0,
        i = 0,
        broken = false;
      function mask(a: number, b: number, value?: string) {
        code += text.slice(start, a) + (value === undefined ? "" : '"').padEnd(b - a);
        start = b;
        if (value !== undefined) (values ??= new Map<number, string>()).set(a, value);
        paint?.(a, b, value === undefined ? "comment" : "literal");
      }
      if (!block && rules.lineComment?.test(text)) {
        mask(0, text.length);
        i = text.length;
      }
      while (i < text.length) {
        const ch = text[i];
        if (block) {
          const end = text.indexOf(block, i);
          const next = end < 0 ? text.length : end + block.length;
          mask(i, next);
          i = next;
          if (end >= 0) block = "";
          continue;
        }
        const pair = rules.blocks?.find(([open]) => text.startsWith(open, i));
        if (pair) {
          block = pair[1];
          mask(i, i + pair[0].length);
          i += pair[0].length;
          continue;
        }
        if (
          rules.comments.some(
            (mark) =>
              text.startsWith(mark, i) &&
              !(mark === "#" && rules.hashAttribute && text[i + 1] === "["),
          )
        ) {
          mask(i, text.length);
          break;
        }
        if (rules.identifierQuote && ch === "'" && /[\w']/.test(text[i - 1] ?? "")) {
          i++;
          continue;
        }
        if ((rules.quotes ?? "'\"").includes(ch)) {
          const a = i++;
          let closed = false;
          while (i < text.length) {
            if (text[i] === "\\") {
              i = Math.min(i + 2, text.length);
              continue;
            }
            if (text[i++] === ch) {
              if (text[i] === ch) {
                i++;
                continue;
              }
              closed = true;
              break;
            }
          }
          mask(a, i, closed ? text.slice(a + 1, i - 1) : "");
          broken ||= !closed;
          continue;
        }
        if (paint) {
          token.lastIndex = i;
          const m = token.exec(text);
          if (m) {
            const v = m[0];
            paint(
              i,
              token.lastIndex,
              keywords.has(v.toLowerCase())
                ? "keyword"
                : /^\d/.test(v)
                  ? "number"
                  : /^\s*\(/.test(text.slice(token.lastIndex, token.lastIndex + 12))
                    ? "call"
                    : /^[A-Z]/.test(v)
                      ? "type"
                      : /^[\w$]/.test(v)
                        ? "name"
                        : "operator",
            );
            i = token.lastIndex;
            continue;
          }
        }
        i++;
      }
      return {
        code: code + text.slice(start),
        literal: (at: number) => values?.get(at) ?? "",
        broken,
      };
    },
  };
}
