import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import type { ProjectGraph, SavedWorkspaceRecord } from "@/core/contracts/types";
import { Menu, Pick } from "./Controls";
export interface Context {
  graph: ProjectGraph;
  previous?: ProjectGraph;
  saved: SavedWorkspaceRecord[];
}
export interface Slot {
  label: string;
  value?: ProjectGraph;
}
export function Revision({
  context,
  label,
  slot,
  update,
  read,
  busy,
}: {
  context: Context;
  label: string;
  slot: Slot;
  update: (v: Slot) => void;
  read: (f: File) => void;
  busy: boolean;
}) {
  const { graph, previous, saved } = context;
  const options: [string, string][] = [["active", "Current map"]];
  if (previous) options.push(["prev", "Previous folder revision"]);
  if (label === "Base" || !slot.value) options.push(["none", "No revision"]);
  for (const item of saved)
    options.push(["saved:" + item.id, "Saved · " + item.name + " · " + item.savedAt]);
  if (slot.label === "import") options.push(["import", slot.value?.name || "Imported map"]);
  const g = slot.value;
  return (
    <div className="cr-slot">
      <Menu
        disabled={busy}
        label={label}
        value={slot.label}
        pick={(v) =>
          update({
            label: v,
            value:
              v === "active"
                ? graph
                : v === "prev"
                  ? previous
                  : v === "import"
                    ? g
                    : saved.find((s) => "saved:" + s.id === v)?.graph,
          })
        }
        options={options}
      />
      {g ? (
        <>
          <strong>{g.name}</strong>
          <div className="cr-count">
            {g.nodes.length} files · {g.edges.length} links
          </div>
          <small>
            {Object.keys(g.sourceContents).length} with source · {g.excludedEntries.length} excluded
          </small>
          <Disclosure>
            <summary>Inspect {label.toLowerCase()}</summary>
            <p>
              {g.sourceKind} · {g.analyzedAt}
            </p>
            <p>
              Map {g.schemaVersion} · Rules v{g.rules.version} · {g.rules.layers.length} layers ·{" "}
              {g.rules.owners.length} boundaries · {g.rules.exceptions.length} exceptions
            </p>
            <p>
              {g.summary.analyzedFiles} analyzed · {g.summary.parseErrorCount} parse errors ·{" "}
              {g.unresolvedImports.length} unresolved or external imports
            </p>
            {g.excludedEntries.slice(0, 40).map((e, i) => (
              <div key={i}>
                {e.path} · {e.reason}
              </div>
            ))}
            {g.excludedEntries.length > 40 && <small>First 40 exclusions shown.</small>}
          </Disclosure>
        </>
      ) : (
        <p>Choose a map for a comparison. One revision supports exploration only.</p>
      )}
      <Pick
        disabled={busy}
        label={"Open " + label.toLowerCase() + " ZIP or snapshot"}
        accept=".zip,.json,.repograph"
        read={read}
      />
    </div>
  );
}
