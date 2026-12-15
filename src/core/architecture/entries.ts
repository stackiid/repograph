import type { FileNode } from "../contracts/types";
// Null selects the automatic policy. An explicit array replaces it.
export function entryPoints(nodes: FileNode[], override: string[] | null) {
  if (override !== null) {
    const valid = new Set(nodes.filter((n) => n.analysisStatus === "analyzed").map((n) => n.id));
    if (!override.length)
      throw new Error("Choose at least one analyzed entry file or use automatic entries.");
    for (const id of override)
      if (!valid.has(id)) throw new Error("Entry must match an analyzed file: " + id);
    return new Set([...override].sort());
  }
  return new Set(
    nodes
      .filter(
        (n) =>
          n.analysisStatus === "analyzed" &&
          n.category !== "test" &&
          (n.category === "entry" ||
            n.routesDetected.length > 0 ||
            /^(main\.go|Main\.java|__main__\.py|main\.[cm]?[tj]s)$/.test(n.name)),
      )
      .map((n) => n.id)
      .sort(),
  );
}
