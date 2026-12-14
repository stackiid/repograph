import { useMemo, useState } from "react";
import { definitionCatalog } from "@/core/symbols/catalog";
import type { SymbolReference } from "@/core/contracts/types";
import type { Navigation } from "./LocationActions";
import { SymbolRow } from "./SymbolRow";

export function SymbolPanel(nav: Navigation) {
  const { graph } = nav;
  const [term, setTerm] = useState("");
  const [limit, setLimit] = useState(60);
  const items = useMemo(() => [...definitionCatalog(graph.nodes).byId.values()], [graph.nodes]);
  const incoming = useMemo(() => {
    const byTarget = new Map<string, SymbolReference[]>();
    for (const ref of graph.references ?? [])
      if (ref.targetId) {
        const list = byTarget.get(ref.targetId) ?? [];
        list.push(ref);
        byTarget.set(ref.targetId, list);
      }
    return byTarget;
  }, [graph.references]);
  const matches = useMemo(() => {
    const query = term.trim().toLowerCase();
    return items.filter(({ file, symbol }) =>
      [symbol.name, file.id, symbol.scope, symbol.kind, ...(symbol.aliases ?? [])].some((s) =>
        s?.toLowerCase().includes(query),
      ),
    );
  }, [items, term]);
  return (
    <section
      aria-label="Symbol index"
      className="flex-1 min-h-0 overflow-auto text-xs divide-y divide-[var(--border-subtle)]"
    >
      <div className="p-3 space-y-2">
        <label className="block font-medium" htmlFor="symbol-query">
          Find a symbol
        </label>
        <input
          id="symbol-query"
          type="search"
          className="w-full p-2 rounded-md bg-[var(--bg-canvas)] border border-[var(--border-default)]"
          placeholder="Name, kind, scope or file"
          value={term}
          onChange={(e) => {
            setTerm(e.target.value);
            setLimit(60);
          }}
        />
        <p role="status">{matches.length} definitions</p>
        {!graph.references && <p>Legacy snapshot. Reimport the project to index references.</p>}
        {!graph.optionsUsed.includeSymbolEdges && (
          <p>Reference indexing was disabled for this analysis.</p>
        )}
        {!matches.length && (
          <p>No matching declarations. Try another name or check parser coverage.</p>
        )}
      </div>
      {matches.slice(0, limit).map((entry) => (
        <SymbolRow
          key={entry.symbol.id}
          {...nav}
          entry={entry}
          refs={incoming.get(entry.symbol.id) ?? []}
        />
      ))}
      {matches.length > limit && (
        <button type="button" className="underline p-3" onClick={() => setLimit(limit + 60)}>
          Show more definitions
        </button>
      )}
    </section>
  );
}
