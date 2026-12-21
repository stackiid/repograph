import { SearchField } from "@/shared/ui/controls/SearchField";
import { Select, Choice } from "@/shared/ui/controls/Select";
import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { Checkbox } from "@/shared/ui/controls/Checkbox";
import { Notification } from "@/shared/ui/feedback/Notification";
import { useMemo, useState } from "react";
import { callPath } from "@/core/calls/paths";
import type { Definition } from "@/core/symbols/catalog";
import type { SymbolReference } from "@/core/contracts/types";

function Endpoint({
  items,
  label,
  choose,
  value,
}: {
  items: Definition[];
  label: string;
  choose: (id: string) => void;
  value: string;
}) {
  const [search, setSearch] = useState("");
  const choices = items.filter(({ file, symbol }) =>
    [symbol.name, symbol.scope, file.id].join(" ").toLowerCase().includes(search.toLowerCase()),
  );
  const list = choices.slice(0, 100);
  const selected = items.find((item) => item.symbol.id === value);
  if (selected && !list.includes(selected)) list.unshift(selected);
  return (
    <div className="space-y-1">
      {items.length > 100 && (
        <SearchField
          type="search"
          aria-label={"Filter " + label}
          placeholder="Filter functions"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="p-2 w-full bg-[var(--bg-canvas)] rounded"
        />
      )}
      <label className="block">
        {label}
        <Select
          className="block mt-1 p-2 w-full rounded bg-[var(--bg-canvas)] border border-[var(--border-default)]"
          value={value}
          onValueChange={(choiceValue) => choose(choiceValue)}
        >
          <Choice value="">Choose a function</Choice>
          {list.map(({ symbol: s, file }) => (
            <Choice key={s.id} value={s.id}>
              {s.scope ? s.scope + "." : ""}
              {s.name} · {file.path} L{s.line}
            </Choice>
          ))}
        </Select>
      </label>
      {choices.length > 100 && <p>Showing 100 matches. Refine the filter.</p>}
    </div>
  );
}
export function CallTrace({
  items,
  calls,
  show,
}: {
  items: Definition[];
  calls: SymbolReference[];
  show: (call: SymbolReference) => React.ReactNode;
}) {
  const [start, setStart] = useState(""),
    [end, setEnd] = useState(""),
    [inferred, setInferred] = useState(false);
  const path = useMemo(
    () => (start && end ? callPath(calls, start, end, inferred) : null),
    [calls, start, end, inferred],
  );
  return (
    <Disclosure className="p-3">
      <summary className="font-semibold cursor-pointer">Trace a call path</summary>
      <div className="mt-3 space-y-2">
        <Endpoint items={items} label="Caller" value={start} choose={setStart} />
        <Endpoint items={items} label="Destination" value={end} choose={setEnd} />
        <label className="flex gap-2 items-center">
          <Checkbox
            type="checkbox"
            checked={inferred}
            onChange={(e) => setInferred(e.target.checked)}
          />
          Include inferred links
        </label>
        <Notification as="p" role="status">
          {!start || !end
            ? "Choose both endpoints. A repeated endpoint searches for recursion."
            : path
              ? path.length + " calls in shortest static path"
              : "No path under the selected confidence rules."}
        </Notification>
        {path?.slice(0, 60).map(show)}
        {path && path.length > 60 && (
          <p>First 60 steps shown. Choose a closer endpoint for the remaining steps.</p>
        )}
      </div>
    </Disclosure>
  );
}
