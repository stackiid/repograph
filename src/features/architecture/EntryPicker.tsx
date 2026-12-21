import { Button } from "@/shared/ui/controls/Button";
import { SearchField } from "@/shared/ui/controls/SearchField";
import { useState } from "react";
import type { ProjectGraph } from "@/core/contracts/types";
import type { RuleSet } from "@/core/contracts/rules";
export function EntryPicker({
  graph,
  draft,
  update,
}: {
  graph: ProjectGraph;
  draft: RuleSet;
  update: (v: RuleSet) => void;
}) {
  const [query, search] = useState("");
  const choices = graph.nodes.filter(
    (n) =>
      n.analysisStatus === "analyzed" &&
      n.id.toLowerCase().includes(query.toLowerCase()) &&
      !draft.entries?.includes(n.id),
  );
  return (
    <div>
      <h4>Entry points</h4>
      <p className="ar-note">
        Automatic mode uses analyzed entry files, conventional main files and literal routes. Adding
        a file replaces these defaults with an explicit list.
      </p>
      {draft.entries ? (
        <div className="ar-tools">
          {draft.entries.map((id) => (
            <Button
              key={id}
              className="ar-button"
              onClick={() => {
                const entries = draft.entries?.filter((e) => e !== id);
                update({ ...draft, entries: entries?.length ? entries : null });
              }}
            >
              Remove {id}
            </Button>
          ))}
          <Button className="ar-button" onClick={() => update({ ...draft, entries: null })}>
            Use automatic entries
          </Button>
        </div>
      ) : (
        <p>Automatic entries</p>
      )}
      <label>
        Find an entry file
        <SearchField
          type="search"
          value={query}
          onChange={(e) => search(e.target.value)}
          placeholder="Filter by path"
        />
      </label>
      <div className="ar-tools">
        {choices.slice(0, 5).map((n) => (
          <Button
            className="ar-button"
            key={n.id}
            onClick={() => update({ ...draft, entries: [...(draft.entries ?? []), n.id] })}
          >
            Add {n.id}
          </Button>
        ))}
      </div>
      {choices.length > 5 && (
        <p className="ar-note">Showing five matches. Refine the path to find another file.</p>
      )}
    </div>
  );
}
