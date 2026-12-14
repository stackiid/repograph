import { type FileNode, type RelationshipEdge } from "../contracts/types";

function escapeMermaidLabel(label: string): string {
  return label.replace(/"/g, "#quot;").replace(/\[/g, "(").replace(/\]/g, ")").replace(/[<>]/g, "");
}

export function generateMermaidFlowchart(
  nodes: FileNode[],
  edges: RelationshipEdge[],
  maxNodes = 120,
): string {
  const limitedNodes = nodes.slice(0, maxNodes);
  const allowedIds = new Set(limitedNodes.map((n) => n.id));
  const idMap = new Map<string, string>();
  limitedNodes.forEach((n, idx) => idMap.set(n.id, `N${idx + 1}`));

  const lines: string[] = [
    "flowchart LR",
    "  classDef defaultNode fill:#11171B,stroke:#2A353B,color:#F1F5F6,stroke-width:1px;",
    "  classDef cycleNode fill:#2A1F18,stroke:#E6B45C,color:#F1F5F6,stroke-width:2px;",
    "  classDef entryNode fill:#112623,stroke:#35C6B0,color:#F1F5F6,stroke-width:2px;",
  ];

  for (const n of limitedNodes) {
    const safeId = idMap.get(n.id)!;
    const cls = n.metrics.inCycle
      ? ":::cycleNode"
      : n.metrics.isEntryCandidate
        ? ":::entryNode"
        : ":::defaultNode";
    lines.push(`  ${safeId}["${escapeMermaidLabel(n.path)}"]${cls}`);
  }

  for (const e of edges) {
    if (!allowedIds.has(e.source) || !allowedIds.has(e.target)) continue;
    const s = idMap.get(e.source)!;
    const t = idMap.get(e.target)!;
    const connector =
      e.primaryKind === "re-export" || e.primaryKind === "dynamic-import" ? "-.->" : "-->";
    const lineTag = e.evidence[0] ? `L${e.evidence[0].line} ${e.primaryKind}` : e.primaryKind;
    lines.push(`  ${s} ${connector}|"${escapeMermaidLabel(lineTag)}"| ${t}`);
  }

  if (nodes.length > maxNodes) {
    lines.push(`  %% Truncated to ${maxNodes} of ${nodes.length} visible nodes for readability`);
  }

  return lines.join("\n");
}
