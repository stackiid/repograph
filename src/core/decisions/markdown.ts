import { markdownEncoder } from "../export/report/markdownText";
import { validDecision, type Decision } from "./records";
export function exportEntry(entry: Decision) {
  if (!validDecision(entry)) throw Error("Invalid entry.");
  const escape = markdownEncoder();
  const lines = ["# " + escape(entry.title), "", entry.kind + " · " + escape(entry.updatedAt)];
  if (entry.module) lines.push("", "Module · " + escape(entry.module));
  if (entry.view) lines.push("", "Saved view · " + escape(entry.view));
  // Retain headings, emphasis, lists and code, but neutralize embedded HTML and link syntax.
  const body = entry.body
    .replace(/[&<>\[\]]/g, (ch) => "&#" + ch.charCodeAt(0) + ";")
    .replace(/:\/\//g, "&#58;//");
  return [...lines, "", body, ""].join("\n");
}
