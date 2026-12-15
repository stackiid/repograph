import type { FileNode, GraphFilterState, RelationshipEdge } from "../contracts/types";
import { getParentDirectory } from "../archive/pathUtils";
type Mode = GraphFilterState["groupBy"];
export interface Group {
  key: string;
  id: string;
  members: FileNode[];
  internal: RelationshipEdge[];
  external: RelationshipEdge[];
}
export function groupIndex(nodes: FileNode[], mode: Mode) {
  const packages = new Set(
    nodes
      .filter((n) =>
        [
          "package.json",
          "go.mod",
          "Cargo.toml",
          "pyproject.toml",
          "pom.xml",
          "composer.json",
        ].includes(n.name),
      )
      .map((n) => n.directory),
  );
  const counts = new Map<string, number>(),
    keys = new Map<string, string[]>();
  for (const file of nodes) {
    const parts = file.directory.split("/"),
      choices: string[] = [];
    for (let i = 0; i < parts.length; i++) {
      const dir = parts.slice(0, i + 1).join("/");
      if (
        mode === "folder" ||
        (mode === "feature" && i > 0 && ["features", "modules"].includes(parts[i - 1]))
      )
        choices.push(dir);
      if (mode === "package" && packages.has(dir)) choices[0] = dir;
    }
    if (mode === "package" && !choices.length && packages.has(".")) choices.push(".");
    keys.set(file.id, choices);
    for (const key of choices) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return { keys, counts };
}

function card(g: Group, owners: Map<string, string>): FileNode {
  const { members, id, key, external } = g;
  const fanIn = external.filter((e) => owners.get(e.target) === id).length,
    fanOut = external.length - fanIn;
  return {
    id,
    path: key + " (" + members.length + " files collapsed)",
    name: (key.split("/").pop() || key) + "/ [" + members.length + "]",
    extension: "folder",
    directory: getParentDirectory(key),
    language: "other",
    category: "module",
    sizeBytes: members.reduce((s, m) => s + m.sizeBytes, 0),
    lineCount: members.reduce((s, m) => s + m.lineCount, 0),
    analysisStatus: "analyzed",
    symbols: [],
    routesDetected: [],
    metrics: {
      fanIn,
      fanOut,
      instability: external.length ? Number((fanOut / external.length).toFixed(2)) : 0,
      depthFromEntry: null,
      centralityScore: members.reduce((s, m) => Math.max(s, m.metrics.centralityScore), 0),
      isEntryCandidate: members.some((m) => m.metrics.isEntryCandidate),
      isOrphanCandidate: false,
      inCycle: members.some((m) => m.metrics.inCycle),
      relatedTestIds: [],
    },
  };
}

export function foldView(
  files: FileNode[],
  links: RelationshipEdge[],
  filter: GraphFilterState,
  all: FileNode[],
) {
  const groups = new Map<string, Group>(),
    contributors = new Map<string, RelationshipEdge[]>(),
    owners = new Map<string, string>();
  const base = { groups, contributors, owners, files, links };
  if (!filter.collapsedDirectories.length) return { ...base, nodes: files, edges: links };
  const index = groupIndex(all, filter.groupBy),
    hidden = new Set(filter.collapsedDirectories);
  const ids = new Map<string, string>(),
    nodes: FileNode[] = [];
  for (const f of files) {
    const key = index.keys.get(f.id)?.find((k) => hidden.has(k));
    if (!key) {
      nodes.push(f);
      continue;
    }
    if (!ids.has(key)) {
      let id = "[" + (filter.groupBy === "folder" ? "dir" : filter.groupBy) + "]:" + key;
      while (index.keys.has(id) || groups.has(id)) id += ":";
      ids.set(key, id);
      groups.set(id, { id, key, members: [], internal: [], external: [] });
    }
    const id = ids.get(key)!;
    owners.set(f.id, id);
    groups.get(id)!.members.push(f);
  }
  const buckets = new Map<string, RelationshipEdge[]>(),
    edges: RelationshipEdge[] = [];
  for (const e of links) {
    const source = owners.get(e.source) ?? e.source,
      target = owners.get(e.target) ?? e.target;
    if (!groups.has(source) && !groups.has(target)) {
      edges.push(e);
      continue;
    }
    if (source === target) {
      groups.get(source)!.internal.push(e);
      continue;
    }
    const key = JSON.stringify([source, target]),
      list = buckets.get(key) ?? [];
    list.push(e);
    buckets.set(key, list);
  }
  for (const list of buckets.values()) {
    const first = list[0],
      source = owners.get(first.source) ?? first.source,
      target = owners.get(first.target) ?? first.target;
    const e: RelationshipEdge = {
      ...first,
      source,
      target,
      kinds: [...new Set(list.flatMap((v) => v.kinds))],
      evidence: list.flatMap((v) => v.evidence),
      inCycle: list.some((v) => v.inCycle),
      confidence: list.some((v) => v.confidence === "confirmed") ? "confirmed" : "inferred",
    };
    contributors.set(e.id, list);
    edges.push(e);
    // One boundary record per underlying relationship for accurate fan counts.
    for (const item of list) {
      groups.get(source)?.external.push(item);
      groups.get(target)?.external.push(item);
    }
  }
  return {
    ...base,
    nodes: [...nodes, ...Array.from(groups.values(), (g) => card(g, owners))],
    edges,
  };
}
export type GraphView = ReturnType<typeof foldView>;
