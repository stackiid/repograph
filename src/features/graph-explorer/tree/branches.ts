import type { FileNode, FolderRecord } from "@/core/contracts/types";

export type Branch = {
  name: string;
  path: string;
  children: Map<string, Branch>;
  count: number;
  files: FileNode[];
};

function branch(path: string, name: string): Branch {
  return { path, name, children: new Map(), count: 0, files: [] };
}

// Build only the visible page, including virtual parents with no files of their own.
export function branches(folders: FolderRecord[], limit: number) {
  const root = branch(".", "(root)");
  let left = limit;
  for (const { directory, files } of folders) {
    if (left <= 0) break;
    let node = root;
    node.count += files.length;
    if (directory !== ".")
      for (const part of directory.split("/")) {
        const path = node === root ? part : node.path + "/" + part;
        if (!node.children.has(part)) node.children.set(part, branch(path, part));
        node = node.children.get(part)!;
        node.count += files.length;
      }
    node.files = files.slice(0, left);
    left -= node.files.length;
  }
  root.count = folders.reduce((n, d) => n + d.files.length, 0);
  return root;
}

export type Entry = { depth: number; item: Branch | FileNode; open: boolean };
export function visibleEntries(root: Branch, expanded: Record<string, boolean>, initial = true) {
  const rows: Entry[] = [];
  const pending = [{ item: root as Branch | FileNode, depth: 0 }];
  while (pending.length) {
    const { item, depth } = pending.pop()!;
    const open =
      "children" in item &&
      (Object.prototype.hasOwnProperty.call(expanded, item.path) ? expanded[item.path] : initial);
    rows.push({ item, depth, open });
    if (open && "children" in item) {
      for (let i = item.files.length - 1; i >= 0; --i)
        pending.push({ item: item.files[i], depth: depth + 1 });
      for (const child of [...item.children.values()].reverse())
        pending.push({ item: child, depth: depth + 1 });
    }
  }
  return rows;
}
