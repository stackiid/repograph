import { Select, Choice } from "@/shared/ui/controls/Select";
import { Input as FileInput } from "@/shared/ui/controls/Input";
import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { Button } from "@/shared/ui/controls/Button";
import { Notification } from "@/shared/ui/feedback/Notification";
import { useRef, useState, useEffect } from "react";
import type { ProjectGraph, SavedWorkspaceRecord } from "@/core/contracts/types";
import type { ComparisonResult, Input } from "@/core/comparison/job";
import { compareInBrowser } from "@/workers/compareInBrowser";
import { describeFailure } from "@/core/diagnostics/operationError";
import { Records } from "./common";
interface Projects {
  previous?: ProjectGraph;
  graph: ProjectGraph;
  saved: SavedWorkspaceRecord[];
}
function Snapshot({
  previous,
  graph,
  saved,
  label,
  update,
  initial,
}: Projects & { label: string; update: (input?: Input) => void; initial: string }) {
  const [value, pick] = useState(initial);
  return (
    <div>
      <label>
        {label}
        <Select
          value={value}
          onValueChange={(choiceValue) => {
            const v = choiceValue;
            pick(v);
            update(
              v === "previous"
                ? previous
                : v === "active"
                  ? graph
                  : saved.find((r) => "saved:" + r.id === v)?.graph,
            );
          }}
        >
          {previous && <Choice value="previous">Previous revision</Choice>}
          <Choice value="active">Current · {graph.name}</Choice>
          <Choice value="json">Open JSON or .repograph</Choice>
          {saved.map((r) => (
            <Choice key={r.id} value={"saved:" + r.id}>
              {r.name} · {r.savedAt}
            </Choice>
          ))}
        </Select>
      </label>
      {value === "json" && (
        <FileInput
          type="file"
          aria-label={label + " JSON"}
          accept=".json,.repograph,application/json"
          onChange={(e) => update(e.target.files?.[0])}
        />
      )}
    </div>
  );
}
function DifferenceList({ name, rows }: { name: string; rows: string[] }) {
  const [open, set] = useState(false);
  if (!rows.length) return <p>{name} (0)</p>;
  return (
    <Disclosure onToggle={(e) => set(e.currentTarget.open)}>
      <summary>
        {name} ({rows.length})
      </summary>
      {open && <Records items={rows} render={(s) => <code>{s}</code>} />}
    </Disclosure>
  );
}
export function ComparePanel(props: Projects) {
  const task = useRef<AbortController | null>(null);
  const [before, left] = useState<Input | undefined>(props.previous ?? props.graph),
    [after, right] = useState<Input | undefined>(props.previous ? props.graph : undefined);
  const [busy, setBusy] = useState(false),
    [error, warn] = useState(""),
    [status, say] = useState(""),
    [result, show] = useState<ComparisonResult>();
  useEffect(() => () => task.current?.abort(), []);
  function reset(message = "") {
    task.current?.abort();
    setBusy(false);
    show(undefined);
    warn("");
    say(message);
  }
  async function compare() {
    if (!before || !after) return;
    reset();
    const controller = new AbortController();
    task.current = controller;
    setBusy(true);
    say("Validating both snapshots and comparing records...");
    try {
      const data = await compareInBrowser({ version: 1, before, after }, controller.signal, () =>
        say("Worker unavailable. Comparing locally on the main thread."),
      );
      if (!controller.signal.aborted) {
        show(data);
        say("Comparison complete.");
      }
    } catch (e) {
      if (!controller.signal.aborted) {
        warn("Cannot compare these snapshots. " + describeFailure(e));
        say("");
      }
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }
  return (
    <>
      <h3>Compare snapshots</h3>
      <p>
        Choose the earlier and later projects or open JSON and .repograph files. Local comparisons
        do not replace or save the current workspace. Legacy 1.0 and 1.1 exports are validated and
        migrated in memory.
      </p>
      <div className="ins-grid">
        <Snapshot
          {...props}
          initial={props.previous ? "previous" : "active"}
          label="Before"
          update={(v) => {
            reset();
            left(v);
          }}
        />
        <Snapshot
          {...props}
          initial={props.previous ? "active" : "json"}
          label="After"
          update={(v) => {
            reset();
            right(v);
          }}
        />
      </div>
      <div className="ins-actions">
        <Button busy={busy} disabled={busy || !before || !after} onClick={compare}>
          Compare snapshots
        </Button>
        {busy && <Button onClick={() => reset("Comparison cancelled.")}>Cancel comparison</Button>}
        <Notification as="span" role="status">
          {status || (!error && (!before || !after) ? "Choose both snapshots to continue." : "")}
        </Notification>
      </div>
      {error && (
        <Notification as="p" role="alert">
          {error}
        </Notification>
      )}
      {result && (
        <>
          <h3>
            {result.before} to {result.after}
          </h3>
          <p>
            File changes use source when retained, size, lines, classification and declaration
            metadata. Missing text can hide edits. Symbol groups use path, scope and name. With both
            texts available, complete spans also reveal edits inside declarations. A moved
            declaration can change its span. Links use ordered file pairs and recorded evidence.
            Analysis settings and parser versions can affect results.
          </p>
          {(["files", "symbols", "relationships"] as const).map((k) => (
            <div key={k}>
              <h3>{k === "files" ? "Files" : k === "symbols" ? "Symbols" : "Relationships"}</h3>
              {(["added", "removed", "changed"] as const).map((a) => (
                <DifferenceList
                  key={a}
                  name={a[0].toUpperCase() + a.slice(1) + " " + k}
                  rows={result[k][a]}
                />
              ))}
            </div>
          ))}
          <h3>Rename evidence</h3>
          <p>
            Possible moves require unique identical nonempty text. Copies are ambiguous. Both paths
            remain in added and removed lists. Edited or source-free moves cannot be proven.
          </p>
          <DifferenceList name="Possible renames" rows={result.possible} />
          <DifferenceList name="Ambiguous renames" rows={result.ambiguous} />
          <DifferenceList name="Common files without comparable text" rows={result.unknown} />
        </>
      )}
    </>
  );
}
