import type { FolderRecord, ProjectGraph } from "../contracts/types";
import { compileSearch } from "./search";

// Folder membership is derived from canonical paths so v1 snapshots have a single source of truth.
export function groupFiles(graph: ProjectGraph, query: string): FolderRecord[] {
  const search = compileSearch(graph, query);
  const folders = new Map<string, FolderRecord>();
  for (const file of graph.nodes) {
    if (!search.matches(file)) continue;
    const directory = file.directory;
    const folder = folders.get(directory) ?? { id: "[dir]:" + directory, directory, files: [] };
    folder.files.push(file);
    folders.set(directory, folder);
  }
  return [...folders.values()].sort((a, b) =>
    a.directory === "." ? -1 : b.directory === "." ? 1 : a.directory.localeCompare(b.directory),
  );
}
