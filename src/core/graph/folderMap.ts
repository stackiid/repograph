import type { FileNode, RelationshipEdge } from "../contracts/types";
import type { ComputedLayout } from "./layoutEngine";
import type { GraphView } from "./grouping";

// A leading slash is reserved for view-only folder IDs. Repository paths are relative.
export const rootId = "/";
interface Directory {
  path: string;
  parent: string;
  children: string[];
  files: number;
  card: FileNode;
}
function directory(path: string, parent: string, name: string): Directory {
  return {
    path,
    parent,
    children: [],
    files: 0,
    card: {
      id: rootId + path,
      name,
      path,
      directory: parent.slice(1) || ".",
      extension: "folder",
      language: "other",
      category: "module",
      sizeBytes: 0,
      lineCount: 0,
      analysisStatus: "analyzed",
      symbols: [],
      routesDetected: [],
      metrics: {
        fanIn: 0,
        fanOut: 0,
        instability: 0,
        depthFromEntry: null,
        centralityScore: 0,
        isEntryCandidate: false,
        isOrphanCandidate: false,
        inCycle: false,
        relatedTestIds: [],
      },
    },
  };
}
export function indexFolders(files: FileNode[]) {
  const folders = new Map([[rootId, directory("", "", "Root")]]);
  const byId = new Map<string, FileNode>(),
    parents = new Map<string, string>();
  for (const file of files) {
    let owner = rootId;
    for (const name of file.path.split("/").slice(0, -1)) {
      const id = owner === rootId ? rootId + name : owner + "/" + name;
      if (!folders.has(id)) {
        folders.set(id, directory(id.slice(1), owner, name));
        folders.get(owner)!.children.push(id);
        parents.set(id, owner);
      }
      owner = id;
    }
    byId.set(file.id, file);
    parents.set(file.id, owner);
    const dir = folders.get(owner)!;
    dir.children.push(file.id);
    dir.files++;
  }
  const sort = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
  for (const dir of Array.from(folders.values()).reverse()) {
    if (dir.parent) folders.get(dir.parent)!.files += dir.files;
    dir.children.sort(
      (a, b) => Number(folders.has(b)) - Number(folders.has(a)) || sort.compare(a, b),
    );
  }
  return { folders, parents, byId };
}
export type FolderIndex = ReturnType<typeof indexFolders>;
export function openAncestors(
  index: FolderIndex,
  expanded: ReadonlySet<string>,
  ids: Iterable<string>,
) {
  const next = new Set(expanded);
  for (const id of ids) {
    let parent = index.parents.get(id);
    while (parent && parent !== rootId && !next.has(parent)) {
      next.add(parent);
      parent = index.parents.get(parent);
    }
  }
  return next;
}
export function toggleDirectory(expanded: ReadonlySet<string>, id: string) {
  const next = new Set(expanded);
  if (!next.has(id)) next.add(id);
  else for (const entry of next) if (entry === id || entry.startsWith(id + "/")) next.delete(entry);
  return next;
}
export interface FolderInfo {
  path: string;
  files: number;
  items: number;
  expanded: boolean;
}
export function folderProjection(
  index: FolderIndex,
  expanded: ReadonlySet<string>,
  files: FileNode[],
  links: RelationshipEdge[],
) {
  const nodes: FileNode[] = [],
    info = new Map<string, FolderInfo>(),
    revealed = new Set<string>();
  const branches: { parent: string; child: string }[] = [],
    opened = [rootId];
  // Queue only expanded directories, so a deep closed tree costs one card.
  for (let i = 0; i < opened.length; i++) {
    const parent = opened[i];
    for (const id of index.folders.get(parent)!.children) {
      if (parent !== rootId) branches.push({ parent, child: id });
      const dir = index.folders.get(id);
      if (dir) {
        nodes.push(dir.card);
        info.set(id, {
          path: dir.path,
          files: dir.files,
          items: dir.children.length,
          expanded: expanded.has(id),
        });
        if (expanded.has(id)) opened.push(id);
      } else {
        revealed.add(id);
        nodes.push(index.byId.get(id)!);
      }
    }
  }
  // Never create a dependency from containment. Keep exact evidence references.
  const edges = links.filter((e) => revealed.has(e.source) && revealed.has(e.target));
  const view: GraphView = {
    nodes,
    edges,
    links,
    files,
    groups: new Map(),
    owners: new Map(),
    contributors: new Map(),
  };
  return { view, info, revealed, branches, opened };
}
export type FolderProjection = ReturnType<typeof folderProjection>;

// Expanded branches own disjoint rows. Arrange large sibling lists in columns.
export function folderLayout(
  index: FolderIndex,
  map: FolderProjection,
  spacing: number,
): ComputedLayout {
  const positions: ComputedLayout["positions"] = Object.create(null);
  const sizes = new Map<string, { rows: number; cols: number }>();
  for (const id of [...map.opened].reverse()) {
    const { children } = index.folders.get(id)!;
    const leaf = children.every((c) => !sizes.has(c));
    const cols = leaf && children.length > 5 ? Math.ceil(Math.sqrt(children.length / 5)) : 1;
    const rows = leaf
      ? Math.ceil(children.length / cols)
      : children.reduce((sum, c) => sum + (sizes.get(c)?.rows ?? 1), 0);
    sizes.set(id, { rows, cols });
  }
  const origins = new Map([[rootId, { x: 0, y: 0 }]]);
  const dx = (map.view.nodes.length >= 200 ? 486 : 392) * spacing,
    dy = (map.view.nodes.length >= 200 ? 228 : 180) * spacing;
  for (const id of map.opened) {
    const origin = origins.get(id)!;
    const { rows, cols } = sizes.get(id)!;
    let row = 0;
    for (const child of index.folders.get(id)!.children) {
      const h = sizes.get(child)?.rows ?? 1,
        col = cols > 1 ? Math.floor(row / rows) : 0;
      const x = origin.x + col,
        y = origin.y + (row % rows);
      positions[child] = { x: x * dx, y: (y + Math.floor((h - 1) / 2)) * dy };
      if (sizes.has(child)) origins.set(child, { x: x + 1, y });
      row += h;
    }
  }
  return { positions, clusters: [] };
}
