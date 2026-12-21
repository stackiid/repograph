import { SearchField } from "@/shared/ui/controls/SearchField";
import { Notification } from "@/shared/ui/feedback/Notification";
import { Button } from "@/shared/ui/controls/Button";
import { useMemo, useState } from "react";
import { navigationIndex } from "@/core/symbols/navigation";
import { UnlinkedReferences } from "./UnlinkedReferences";
import type { Navigation } from "./LocationActions";
import { SymbolRow } from "./SymbolRow";

export function SymbolPanel(nav: Navigation) {
  const { graph } = nav;
  const [term, setTerm] = useState("");
  const [limit, setLimit] = useState(60);
  const { definitions, incoming, unlinked } = useMemo(() => navigationIndex(graph), [graph]);
  const items = useMemo(() => Array.from(definitions.values()), [definitions]);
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
        <SearchField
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
        <Notification as="p" role="status">
          {matches.length} definitions
        </Notification>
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
        <Button type="button" className="underline p-3" onClick={() => setLimit(limit + 60)}>
          Show more definitions
        </Button>
      )}
      <UnlinkedReferences {...nav} refs={unlinked} term={term} />
    </section>
  );
}
