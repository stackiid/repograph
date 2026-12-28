import { getParentDirectory } from "../archive/pathUtils";
import type { FileNode } from "../contracts/files";
export const declarationName =
  /^(?:pyproject\.toml|setup\.cfg|pipfile|requirements(?:[-_.][\w.-]+)?\.(?:txt|in)|requirements|poetry\.lock|uv\.lock|pipfile\.lock|pylock\.toml)$/i;
export function isDependencyFile(n: FileNode) {
  return declarationName.test(n.name) || /(^|\/)requirements\/[^/]+\.(txt|in)$/i.test(n.path);
}
export function packageIndex(nodes: readonly FileNode[]) {
  const directories = new Set<string>();
  const modules = new Set<string>();
  const libraryFolders = new Set<string>();
  for (const n of nodes) {
    if (isDependencyFile(n) || n.name === "setup.py") {
      const root = n.directory.replace(/(?:^|\/)requirements$/i, "");
      directories.add(root === "." ? "" : root);
    }
    if (n.language === "python") {
      modules.add(n.path.replace(/(?:\/__init__)?\.py[iw]?$/, ""));
    }
    if (n.name === "__init__.py") libraryFolders.add(n.directory);
  }
  const scopeFor = (path: string) => {
    let dir = getParentDirectory(path);
    while (dir !== ".") {
      if (directories.has(dir)) return dir;
      dir = getParentDirectory(dir);
    }
    return "";
  };
  function shadows(node: FileNode, root: string, mod: string) {
    const prefix = root ? root + "/" : "";
    const sibling = node.directory === "." ? "" : node.directory + "/";
    return (
      modules.has(prefix + mod) ||
      modules.has(prefix + "src/" + mod) ||
      modules.has(sibling + mod) ||
      libraryFolders.has(sibling + mod)
    );
  }
  return { scopeFor, shadows };
}
