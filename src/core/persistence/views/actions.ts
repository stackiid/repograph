import { groupIndex } from "../../graph/grouping";
import type { ProjectGraph } from "../../contracts/types";
import { readBook, type SavedView, type ViewBook, type ViewState } from "./schema";

import { amend, relink, type JournalChange } from "../../decisions/records";
export type Change =
  | JournalChange
  | { kind: "save"; view: SavedView; previous?: string }
  | { kind: "delete"; name: string }
  | { kind: "recover"; draft: SavedView | null };
export function revise(book: ViewBook, change: Change) {
  const next = { ...book, revision: book.revision + 1 };
  if (change.kind === "record" || change.kind === "remove-record")
    next.journal = amend(book.journal, change);
  else if (change.kind === "recover") next.draft = change.draft;
  else if (change.kind === "delete") {
    if (!book.views.some((v) => v.name === change.name)) throw new Error("View no longer exists.");
    if (book.journal) next.journal = relink(book.journal, change.name, null);
    next.views = book.views.filter((v) => v.name !== change.name);
  } else {
    if (book.views.some((v) => v.name === change.view.name && v.name !== change.previous))
      throw new Error("Choose a different view name.");
    if (change.previous && !book.views.some((v) => v.name === change.previous))
      throw new Error("View no longer exists.");
    if (!change.previous && book.views.length >= 100)
      throw new Error("Each workspace supports 100 views.");
    if (book.journal && change.previous)
      next.journal = relink(book.journal, change.previous, change.view.name);
    next.views = [change.view, ...book.views.filter((v) => v.name !== change.previous)];
  }
  return readBook(next);
}

export function restoreView(graph: ProjectGraph, state: ViewState) {
  const ids = new Set(graph.nodes.map((n) => n.id)),
    extensions = new Set(graph.nodes.map((n) => n.extension || "(none)"));
  const f = state.filter;
  const groups = groupIndex(graph.nodes, f.groupBy).counts;
  const dirs = f.groupBy === "folder" ? groups : groupIndex(graph.nodes, "folder").counts;
  const selected = state.selected && ids.has(state.selected) ? state.selected : null;
  const edge = state.edge && graph.edges.some((e) => e.id === state.edge) ? state.edge : null;
  const filter = {
    ...f,
    focusNodeId: f.focusNodeId && ids.has(f.focusNodeId) ? f.focusNodeId : null,
    selectedExtensions: f.selectedExtensions.filter((ext) => extensions.has(ext)),
    collapsedDirectories: f.collapsedDirectories.filter((dir) => groups.has(dir)),
    selectedDirectories: f.selectedDirectories.filter((dir) => dirs.has(dir)),
  };
  const missing =
    selected !== state.selected ||
    edge !== state.edge ||
    filter.focusNodeId !== f.focusNodeId ||
    filter.selectedExtensions.length !== f.selectedExtensions.length ||
    filter.selectedDirectories.length !== f.selectedDirectories.length ||
    filter.collapsedDirectories.length !== f.collapsedDirectories.length;
  return {
    selected,
    edge,
    filter,
    layout: state.layout,
    notice: missing
      ? "Some saved references no longer exist. Missing selections and filters were skipped."
      : "",
  };
}
export function exportViews(project: string, views: SavedView[]) {
  return JSON.stringify(
    {
      format: "RepoGraph views",
      version: 2,
      project,
      views: readBook({ version: 2, revision: 0, views, draft: null }).views,
    },
    null,
    2,
  );
}
