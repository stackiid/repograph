import { useEffect, useMemo, useRef, useState } from "react";
import {
  folderProjection,
  indexFolders,
  openAncestors,
  toggleDirectory,
  rootId,
} from "@/core/graph/folderMap";
import type { GraphView } from "@/core/graph/grouping";

const initial = (project: string) => ({ project, expanded: new Set<string>(), anchor: rootId });

export function useFolderMap(
  project: string,
  active: boolean,
  base: GraphView,
  selected: string | null,
  edge: string | null,
  request: number,
) {
  const [state, update] = useState(() => initial(project));
  const index = useMemo(() => (active ? indexFolders(base.files) : null), [active, base.files]);
  const expanded = useMemo(
    () => (state.project === project ? state.expanded : new Set<string>()),
    [state, project],
  );
  const map = useMemo(
    () => (index ? folderProjection(index, expanded, base.files, base.links) : null),
    [index, expanded, base.files, base.links],
  );
  const link = useMemo(
    () => (edge && active ? base.links.find((e) => e.id === edge) : null),
    [active, base.links, edge],
  );
  const nearby = useMemo(() => {
    const ids = new Set<string>();
    if (map && selected)
      for (const e of base.links) {
        const other = e.source === selected ? e.target : e.target === selected ? e.source : null;
        if (other && !map.revealed.has(other)) ids.add(other);
      }
    return ids;
  }, [map, base.links, selected]);
  function reveal(ids: Iterable<string>, anchor: string) {
    if (index) update({ project, expanded: openAncestors(index, expanded, ids), anchor });
  }
  const hidden = !!selected && !!index?.byId.has(selected) && !map?.revealed.has(selected);
  const hiddenEdge = !!link && (!map?.revealed.has(link.source) || !map?.revealed.has(link.target));
  // Open the root on first entry. Subsequent Jump and inspector requests
  // reveal only the ancestors needed to reach the requested evidence.
  const before = useRef({ selected, edge, request, active, project });
  useEffect(() => {
    const prior = before.current;
    before.current = { selected, edge, request, active, project };
    if (prior.project !== project) {
      update(initial(project));
      return;
    }
    if (!prior.active || !index || !map) return;
    if (selected && hidden && (prior.selected !== selected || prior.request !== request))
      reveal([selected], selected);
    else if (link && prior.edge !== edge && hiddenEdge)
      reveal([link.source, link.target], link.source);
  }, [selected, edge, request, active, project, index, map, link, hidden, hiddenEdge]);
  return {
    index,
    map,
    hidden,
    hiddenEdge,
    anchor: state.project === project ? state.anchor : rootId,
    toggle: (id: string) =>
      update({ project, expanded: toggleDirectory(expanded, id), anchor: id }),
    reset: () => update(initial(project)),
    revealLabel: hidden
      ? "Show file"
      : hiddenEdge
        ? "Show link"
        : nearby.size
          ? "Reveal links (" + nearby.size + ")"
          : null,
    reveal: () => {
      if (hiddenEdge && link) reveal([link.source, link.target], link.source);
      else if (selected) reveal(hidden ? [selected] : nearby, selected);
    },
  };
}
