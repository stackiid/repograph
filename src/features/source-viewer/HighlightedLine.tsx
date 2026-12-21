import type { LanguageId } from "@/core/contracts/types";
import { highlight, type Part } from "./syntax";
export { highlight } from "./syntax";

// Treat every token as a text node. Untrusted source never becomes HTML.
export function HighlightedLine({
  line,
  language,
  parts,
}: {
  line: string;
  language: LanguageId;
  parts?: Part[];
}) {
  return (
    <pre dir="ltr">
      {(parts ?? highlight(line, language)).map((part, index) => (
        <span key={index} className={"syntax-" + part.kind}>
          {part.text}
        </span>
      ))}
    </pre>
  );
}
