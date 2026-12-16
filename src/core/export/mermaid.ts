import type { FileNode, RelationshipEdge } from "../contracts/types";
import { ordered } from "../graph/cycleDetector";
export const directions = ["LR", "TB", "RL", "BT"] as const;
export type Direction = (typeof directions)[number];
// Keep labels inert even in consumers that enable HTML or decode entities twice.
function encode(label: string) {
  let out = "",
    shortened = false,
    escaped = false;
  for (const char of label) {
    const plain = /^[\p{L}\p{N}_. /-]$/u.test(char);
    const value = plain ? char : "⟨" + char.codePointAt(0)?.toString(16).toUpperCase() + "⟩";
    if (out.length + value.length > 112) {
      shortened = true;
      break;
    }
    out += value;
    escaped ||= !plain;
  }
  return { text: out + (shortened ? "…" : ""), escaped, shortened };
}
function fileId(path: string) {
  let a = 2166136261,
    b = 5381;
  for (let i = 0; i < path.length; i++) {
    a = Math.imul(a ^ path.charCodeAt(i), 16777619);
    b = Math.imul(b, 33) ^ path.charCodeAt(i);
  }
  return "F" + (a >>> 0).toString(36) + "_" + (b >>> 0).toString(36);
}
export function mermaidDocument(
  nodes: FileNode[],
  edges: RelationshipEdge[],
  direction: Direction = "LR",
  maxNodes = 120,
) {
  if (
    !directions.includes(direction) ||
    !Number.isInteger(maxNodes) ||
    maxNodes < 1 ||
    maxNodes > 120
  )
    throw new Error("Choose a supported direction and a limit from 1 to 120 files.");
  const files = nodes
    .slice()
    .sort((a, b) => ordered(a.id, b.id))
    .slice(0, maxNodes);
  const ids = new Map<string, string>(),
    taken = new Set<string>();
  const lines = [
    "flowchart " + direction,
    "  classDef normal fill:#fff,stroke:#516980,color:#112936",
    "  classDef cycle fill:#fff5ef,stroke:#9d410f,color:#742e0b,stroke-width:2px",
    "  classDef entry fill:#edfaf8,stroke:#09675d,color:#094941,stroke-width:2px",
  ];
  let short = 0,
    encoded = 0,
    links = 0;
  for (const f of files) {
    let id = fileId(f.id);
    while (taken.has(id)) id += "_";
    taken.add(id);
    ids.set(f.id, id);
    const lab = encode(f.path);
    if (lab.shortened) short++;
    if (lab.escaped) encoded++;
    lines.push(
      `  ${id}["${lab.text}"]:::${f.metrics.inCycle ? "cycle" : f.metrics.isEntryCandidate ? "entry" : "normal"}`,
    );
  }
  let length = lines.join("\n").length + 1;
  for (const e of edges
    .filter((e) => ids.has(e.source) && ids.has(e.target))
    .sort((a, b) => ordered(a.id, b.id))) {
    const line = e.evidence[0]?.line,
      arrow = e.primaryKind === "re-export" || e.primaryKind === "dynamic-import" ? "-.->" : "-->";
    const tag = (line ? "L" + line + " " : "") + e.primaryKind;
    const statement = `  ${ids.get(e.source)} ${arrow}|"${encode(tag).text}"| ${ids.get(e.target)}`;
    if (links >= 320 || length + statement.length >= 46800) break;
    lines.push(statement);
    length += statement.length + 1;
    links++;
  }
  const notice = `Included ${files.length} files and ${links} links. Omitted ${nodes.length - files.length} files and ${edges.length - links} links. Shortened ${short} labels. Encoded ${encoded} labels with hexadecimal character codes. Groups, coordinates and secondary evidence are omitted.`;
  lines.push("  %% " + notice);
  return { text: lines.join("\n"), notice, files: files.length, links };
}
export function generateMermaidFlowchart(
  nodes: FileNode[],
  edges: RelationshipEdge[],
  maxNodes = 120,
  direction: Direction = "LR",
) {
  return mermaidDocument(nodes, edges, direction, maxNodes).text;
}
