import { SearchField } from "@/shared/ui/controls/SearchField";
import { Select, Choice } from "@/shared/ui/controls/Select";
import { Notification } from "@/shared/ui/feedback/Notification";
import { Button } from "@/shared/ui/controls/Button";
import { useMemo, useState } from "react";
import type { DataFlow, SymbolReference } from "@/core/contracts/types";
import { definitionCatalog } from "@/core/symbols/catalog";
import type { Navigation } from "@/features/symbols/LocationActions";
import { CallTrace } from "./CallTrace";
import { CallRow } from "./CallRow";

export function CallsPanel(nav: Navigation) {
  const { graph } = nav;
  const [query, setQuery] = useState(""),
    [state, setState] = useState(""),
    [limit, setLimit] = useState(40);
  const catalog = useMemo(() => definitionCatalog(graph.nodes), [graph.nodes]);
  const calls = useMemo(
    () => graph.references?.filter((ref) => ref.kind === "call") ?? [],
    [graph.references],
  );
  const items = useMemo(
    () =>
      [...catalog.byId.values()].filter(({ symbol: s }) =>
        ["method", "function", "component", "hook"].includes(s.kind),
      ),
    [catalog],
  );
  const byCall = useMemo(() => {
    const flows = new Map<string, DataFlow[]>();
    for (const flow of graph.flows ?? []) {
      const list = flows.get(flow.callId) ?? [];
      list.push(flow);
      flows.set(flow.callId, list);
    }
    return flows;
  }, [graph.flows]);
  function show(call: SymbolReference) {
    return (
      <CallRow
        {...nav}
        key={call.id}
        call={call}
        catalog={catalog}
        flows={byCall.get(call.id) ?? []}
      />
    );
  }
  const term = query.trim().toLowerCase();
  const filtered = calls.filter(
    (r) =>
      (!state || state === r.confidence) &&
      (!term ||
        [
          r.name,
          r.qualifier,
          r.fileId,
          catalog.byId.get(r.ownerId ?? "")?.symbol.name,
          catalog.byId.get(r.targetId ?? "")?.symbol.name,
        ]
          .join(" ")
          .toLowerCase()
          .includes(term)),
  );
  return (
    <section
      aria-label="Static calls"
      className="flex-1 min-h-0 overflow-y-auto text-xs divide-y divide-[var(--border-default)]"
    >
      <div className="p-3 space-y-2">
        <h3 className="font-semibold">Static calls and data flow</h3>
        <p className="text-[var(--text-secondary)]">
          Shows syntax and possible links. Runtime execution and taint propagation are unknown.
        </p>
        {!graph.references ? (
          <p>Reimport the ZIP to calculate calls.</p>
        ) : !graph.optionsUsed.includeSymbolEdges ? (
          <p>Reference indexing was disabled. Enable it in settings and reimport.</p>
        ) : null}
      </div>
      {calls.length > 0 && <CallTrace items={items} calls={calls} show={show} />}
      <div className="p-3 space-y-2">
        <SearchField
          type="search"
          aria-label="Find a call"
          placeholder="Caller, target or path"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setLimit(40);
          }}
          className="p-2 w-full bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded"
        />
        <Select
          aria-label="Call confidence"
          value={state}
          onValueChange={(choiceValue) => {
            setState(choiceValue);
            setLimit(40);
          }}
          className="p-2 w-full bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded"
        >
          <Choice value="">All confidence levels</Choice>
          {["confirmed", "inferred", "unresolved", "unsupported"].map((x) => (
            <Choice key={x}>{x}</Choice>
          ))}
        </Select>
        <Notification as="p" role="status">
          {filtered.length
            ? filtered.length + (filtered.length === 1 ? " call site" : " call sites")
            : "No matching calls"}
        </Notification>
      </div>
      {filtered.slice(0, limit).map(show)}
      {filtered.length > limit && (
        <Button type="button" className="p-3 underline" onClick={() => setLimit(limit + 40)}>
          Show more calls
        </Button>
      )}
    </section>
  );
}
