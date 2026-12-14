import type { FolderRecord, ProjectGraph } from "../contracts/types";
import { evidenceSearch } from "../analysis/evidence";

// Folder membership is derived from canonical paths so v1 snapshots have a single source of truth.
export function groupFiles(graph: ProjectGraph, query: string): FolderRecord[] {
  const term = query.trim().toLowerCase();
  const stateMatches = evidenceSearch(graph, term);
  const folders = new Map<string, FolderRecord>();
  for (const file of graph.nodes) {
    const matches = stateMatches
      ? stateMatches.has(file.id)
      : file.path.toLowerCase().includes(term) ||
        file.symbols.some((s) => s.name.toLowerCase().includes(term)) ||
        file.routesDetected.some((r) => r.toLowerCase().includes(term));
    if (!matches) continue;
    const directory = file.directory;
    const folder = folders.get(directory) ?? { id: "[dir]:" + directory, directory, files: [] };
    folder.files.push(file);
    folders.set(directory, folder);
  }
  return [...folders.values()].sort((a, b) =>
    a.directory === "." ? -1 : b.directory === "." ? 1 : a.directory.localeCompare(b.directory),
  );
}
