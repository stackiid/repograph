import { MiB } from "../limits";
export const markdownLimit = 24 * MiB;
// Bound escaped growth as records are visited, including repeated paths in call evidence.
export function markdownEncoder() {
  let remaining = markdownLimit;
  return (value: string) => {
    if (value.length > remaining || value.length > 262144)
      throw new Error("Markdown text limit reached. Import a smaller project or export JSON.");
    const result = value
      .replace(/[\p{Cc}\u2028\u2029\u202a-\u202e\u2066-\u2069]+/gu, " ")
      .replace(/[&<>\x60\[\]\\*_!|~#@$^{}]/g, (ch) => "&#" + ch.charCodeAt(0) + ";")
      .replace(/:\/\//g, "&#58;//")
      .replace(/\bwww\./gi, (m) => m.slice(0, -1) + "&#46;");
    remaining -= result.length;
    return result;
  };
}
