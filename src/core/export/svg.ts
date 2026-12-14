import { type FileNode, type LayoutMode, type RelationshipEdge } from "../contracts/types";
import { computeGraphLayout } from "../graph/layoutEngine";

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function generateStandaloneSvg(
  projectName: string,
  nodes: FileNode[],
  edges: RelationshipEdge[],
  layoutMode: LayoutMode,
): string {
  const layout = computeGraphLayout(nodes, edges, layoutMode);
  const NODE_W = 236;
  const NODE_H = 74;

  if (nodes.length === 0) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="200" viewBox="0 0 600 200"><rect width="600" height="200" fill="#0B0F12"/><text x="300" y="105" fill="#A6B3B9" font-family="monospace" font-size="14" text-anchor="middle">Empty graph selection</text></svg>`;
  }

  const xs = nodes.map((n) => layout.positions[n.id]?.x ?? 0);
  const ys = nodes.map((n) => layout.positions[n.id]?.y ?? 0);
  const minX = Math.min(...xs) - 80;
  const minY = Math.min(...ys) - 100;
  const maxX = Math.max(...xs) + NODE_W + 80;
  const maxY = Math.max(...ys) + NODE_H + 80;
  const width = Math.max(640, maxX - minX);
  const height = Math.max(420, maxY - minY);

  const svgParts: string[] = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${minX} ${minY} ${width} ${height}">`,
    `  <defs>`,
    `    <marker id="arrow-default" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">`,
    `      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#69AEE8" />`,
    `    </marker>`,
    `    <marker id="arrow-cycle" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">`,
    `      <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#E6B45C" />`,
    `    </marker>`,
    `  </defs>`,
    `  <rect x="${minX}" y="${minY}" width="${width}" height="${height}" fill="#0B0F12" />`,
    `  <text x="${minX + 28}" y="${minY + 38}" fill="#F1F5F6" font-family="Inter, sans-serif" font-size="16" font-weight="600">RepoGraph - ${escapeXml(projectName)} (${nodes.length} files, ${edges.length} edges)</text>`,
  ];

  for (const cluster of layout.clusters) {
    svgParts.push(
      `  <rect x="${cluster.x}" y="${cluster.y}" width="${cluster.width}" height="${cluster.height}" rx="10" fill="#11171B" fill-opacity="0.55" stroke="#2A353B" stroke-dasharray="4 4" />`,
      `  <text x="${cluster.x + 16}" y="${cluster.y + 26}" fill="#A6B3B9" font-family="IBM Plex Mono, monospace" font-size="12">${escapeXml(cluster.directory)}</text>`,
    );
  }

  for (const e of edges) {
    const srcPos = layout.positions[e.source];
    const tgtPos = layout.positions[e.target];
    if (!srcPos || !tgtPos) continue;
    const x1 = srcPos.x + NODE_W;
    const y1 = srcPos.y + NODE_H / 2;
    const x2 = tgtPos.x;
    const y2 = tgtPos.y + NODE_H / 2;
    const dx = Math.max(60, Math.abs(x2 - x1) * 0.45);
    const stroke = e.inCycle ? "#E6B45C" : "#4E6877";
    const dash = e.primaryKind === "re-export" ? ' stroke-dasharray="6 4"' : "";
    const marker = e.inCycle ? "url(#arrow-cycle)" : "url(#arrow-default)";
    svgParts.push(
      `  <path d="M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}" fill="none" stroke="${stroke}" stroke-width="${e.inCycle ? 2 : 1.4}"${dash} marker-end="${marker}" />`,
    );
  }

  for (const n of nodes) {
    const pos = layout.positions[n.id];
    if (!pos) continue;
    const stroke = n.metrics.inCycle
      ? "#E6B45C"
      : n.metrics.isEntryCandidate
        ? "#35C6B0"
        : "#2A353B";
    svgParts.push(
      `  <g transform="translate(${pos.x}, ${pos.y})">`,
      `    <rect width="${NODE_W}" height="${NODE_H}" rx="8" fill="#11171B" stroke="${stroke}" stroke-width="1.5" />`,
      `    <text x="12" y="26" fill="#F1F5F6" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600">${escapeXml(n.name.slice(0, 26))}</text>`,
      `    <text x="12" y="45" fill="#77868D" font-family="IBM Plex Mono, monospace" font-size="10">${escapeXml(n.directory.slice(0, 30))}</text>`,
      `    <text x="12" y="63" fill="#35C6B0" font-family="IBM Plex Mono, monospace" font-size="10">${escapeXml(n.category.toUpperCase())} | in:${n.metrics.fanIn} out:${n.metrics.fanOut}</text>`,
      `  </g>`,
    );
  }

  svgParts.push(`</svg>`);
  return svgParts.join("\n");
}
