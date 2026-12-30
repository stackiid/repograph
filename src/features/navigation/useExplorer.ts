import { restoreView } from "@/core/persistence/views/actions";
import type { ViewState } from "@/core/persistence/views/schema";
import { measure, sample } from "@/core/performance/session";
import { useEffect, useMemo, useState } from "react";
import type {
  Exploration,
  GraphFilterState,
  ProjectGraph,
  RelationshipEdge,
} from "@/core/contracts/types";
import { filterProjectGraphView } from "@/core/graph/filterProjectGraphView";
import { foldView, type Group } from "@/core/graph/grouping";
import { automaticFolders } from "../graph-explorer/renderPolicy";
import type { Appearance } from "../settings/appearance";
import { createInitialFilterState } from "../graph-explorer/defaultFilters";
import { emptyNavigation, restoreNavigation, visit } from "./history";

import { allLinks } from "@/core/graph/filterProjectGraphView";
export const sections = [
  "Navigation",
  "Groups",
  "Neighborhood",
  "Appearance",
  "Evidence",
  "Legend",
  "Shortcuts",
] as const;
export type Section = (typeof sections)[number];
type Detail = { group?: Group; edges?: RelationshipEdge[] };
export type Explorer = ReturnType<typeof useExplorer>;

export function useExplorer(
  graph: ProjectGraph | null,
  appearance: Appearance,
  trace: boolean,
  inspect: () => void,
) {
  const [nav, setNav] = useState(emptyNavigation);
  const [panel, open] = useState<Section | null>(null);
  const [detail, setDetail] = useState<Detail>({});
  const [selected, setSelected] = useState<string | null>(null),
    [edge, setEdge] = useState<string | null>(null);
  const [request, center] = useState(0),
    [notice, announce] = useState("");
  const [scope, setScope] = useState(allLinks);
  const [valuesOnly, setValuesOnly] = useState(false);
  const [manual, update] = useState(createInitialFilterState);
  const ids = useMemo(() => new Set(graph?.nodes.map((n) => n.id)), [graph]);
  const filter = useMemo(
    () => (graph ? automaticFolders(graph, manual, appearance, trace) : manual),
    [graph, manual, appearance, trace],
  );
  const filtered = useMemo(
    () =>
      measure(() =>
        graph
          ? filterProjectGraphView(graph, filter, valuesOnly, scope)
          : foldView([], [], filter, []),
      ),
    [graph, filter, valuesOnly, scope],
  );
  const view = filtered.value;
  useEffect(() => {
    if (graph && filter.searchQuery) sample(graph.summary.timings, "filterMs", filtered.elapsed);
  }, [graph, filtered, filter.searchQuery]);
  const shown = useMemo(() => new Set(view.nodes.map((n) => n.id)), [view]);
  function reset() {
    setValuesOnly(false);
    setScope(allLinks);
    update(createInitialFilterState());
    announce("");
  }
  function setFilter(next: (p: GraphFilterState) => GraphFilterState) {
    announce("");
    update((p) => {
      const result = next(filter === manual ? p : filter);
      // Automatic folds are derived. Editing a search or focus should not make them permanent.
      if (
        filter !== manual &&
        result.autoGroup &&
        result.collapsedDirectories === filter.collapsedDirectories
      )
        return { ...result, collapsedDirectories: [] };
      return result;
    });
  }
  function load(graph: ProjectGraph, saved?: Exploration) {
    setNav(restoreNavigation(new Set(graph.nodes.map((n) => n.id)), saved));
    reset();
    setSelected(null);
    setEdge(null);
    open(null);
    setDetail({});
    center(0);
  }
  function revise(graph: ProjectGraph, state: ViewState) {
    const restored = restoreView(graph, state);
    setNav((n) => restoreNavigation(new Set(graph.nodes.map((f) => f.id)), n));
    setSelected(restored.selected);
    setEdge(restored.edge);
    update(restored.filter);
    announce(restored.notice);
    show(null);
  }
  function applyView(project: ProjectGraph, state: ViewState) {
    const restored = restoreView(project, state);
    setValuesOnly(false);
    setScope(allLinks);
    update(restored.filter);
    setSelected(restored.selected);
    setEdge(restored.edge);
    announce(restored.notice);
    center((n) => n + 1);
    show(null);
  }
  function show(tab: Section | null, detail: Detail = {}) {
    setDetail(detail);
    open(tab);
  }
  function select(id: string | null, fit = false, index?: number) {
    const group = id && view.groups.get(id);
    if (group) {
      show("Groups", { group });
      return;
    }
    if (!id) {
      setSelected(null);
      return;
    }
    if (!ids.has(id)) {
      announce("That file is no longer available.");
      return;
    }
    if (!shown.has(id)) {
      const folded = view.owners.has(id);
      update({
        ...(folded ? filter : createInitialFilterState()),
        collapsedDirectories: [],
        autoGroup: false,
      });
      announce(folded ? "Opened groups to show selection." : "Cleared filters to show selection.");
    } else announce("");
    setNav((n) => (index === undefined ? visit(n, id) : { ...n, cursor: index }));
    setSelected(id);
    setEdge(null);
    show(null);
    if (fit) center((c) => c + 1);
    if (!fit || index === undefined) inspect();
  }
  function link(id: string | null, exact = false) {
    if (id && !exact && view.contributors.has(id)) {
      show("Groups", { edges: view.contributors.get(id) });
      return;
    }
    if (id) {
      if (!graph?.edges.some((e) => e.id === id)) return;
      if (!view.links.some((e) => e.id === id)) {
        setScope(allLinks);
        setValuesOnly(false);
        update({ ...createInitialFilterState(), autoGroup: false });
      } else if (view.groups.size)
        update({ ...filter, autoGroup: false, collapsedDirectories: [] });
      setSelected(null);
      show(null);
      inspect();
    }
    setEdge(id);
  }
  const jump = (id: string) => select(id, true);
  const travel = (index: number) => {
    const id = nav.history[index];
    if (id && ids.has(id)) select(id, true, index);
  };
  function fit() {
    if (selected)
      select(selected, true, nav.history[nav.cursor] === selected ? nav.cursor : undefined);
  }
  return {
    graph,
    valuesOnly,
    setValuesOnly,
    scope,
    setScope,
    selected,
    edge,
    request,
    nav,
    setNav,
    panel,
    detail,
    filter,
    view,
    ids,
    notice,
    manual,
    applyView,
    revise,
    automatic: filter !== manual,
    show,
    setFilter,
    reset,
    load,
    select,
    link,
    jump,
    travel,
    fit,
  };
}
