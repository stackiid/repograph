import { useMemo } from "react";
import type { ProjectGraph, GraphFilterState } from "@/core/contracts/types";
import { inventory } from "@/core/technologies/inventory";
import { Button } from "@/shared/ui/controls/Button";
import { TechnologyIcon } from "./Icon";
const techTerm = /(?:^|\s)tech:(?:"[^"]*"|\S+)/i;
export function TechChips({
  graph,
  filter,
  update,
}: {
  graph: ProjectGraph;
  filter?: GraphFilterState;
  update?: (fn: (current: GraphFilterState) => GraphFilterState) => void;
}) {
  const chips = useMemo(() => {
    const map = new Map<string, { id: string; name: string; count: number }>();
    for (const g of inventory(graph.nodes)) {
      if ([...g.levels].every((l) => l === "locked")) continue;
      const { id, name } = g.profile;
      map.set(id, { id, name, count: (map.get(id)?.count ?? 0) + g.files.size });
    }
    return Array.from(map.values()).sort((a, b) => b.count - a.count);
  }, [graph]);
  if (!chips.length) return null;
  return (
    <div className="tech-chips">
      <strong>Python technologies · {chips.length}</strong>
      <div>
        {chips.map(({ id, name, count }) => {
          const term = "tech:" + id,
            active = filter?.searchQuery.match(techTerm)?.[0].trim() === term;
          const label = (
            <>
              <TechnologyIcon id={id} />
              {name} <small>{count}</small>
            </>
          );
          return update ? (
            <Button
              variant="quiet"
              key={id}
              aria-pressed={active}
              onClick={() =>
                update((prev) => ({
                  ...prev,
                  searchQuery: [prev.searchQuery.replace(techTerm, "").trim(), active ? "" : term]
                    .filter(Boolean)
                    .join(" "),
                }))
              }
            >
              {label}
            </Button>
          ) : (
            <span key={id}>{label}</span>
          );
        })}
      </div>
    </div>
  );
}
