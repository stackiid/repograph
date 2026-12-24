import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDiagramProject, faObjectGroup } from "@fortawesome/free-solid-svg-icons";
import { Button } from "@/shared/ui/controls/Button";
import { Checkbox } from "@/shared/ui/controls/Checkbox";
import { SearchField } from "@/shared/ui/controls/SearchField";
import type { ProjectGraph, FileNode } from "@/core/contracts/types";
import { fromFilter, neighborhood, type Selection } from "./scope";
interface Props {
  graph: ProjectGraph;
  selected?: string | null;
  filtered: FileNode[];
  part: boolean;
  mode: (part: boolean) => void;
  value: Selection;
  change: (choice: Selection) => void;
  count: number;
  links: number;
  busy: boolean;
}
export function ScopePicker({
  graph,
  selected,
  filtered,
  part,
  mode,
  value,
  change,
  count,
  links,
  busy,
}: Props) {
  const [query, search] = useState("");
  const [limit, more] = useState(40);
  const focus = graph.nodes.find((n) => n.id === selected);
  const term = query.trim().toLowerCase();
  const options = graph.nodes.filter((n) => n.path.toLowerCase().includes(term));
  function toggle(id: string) {
    const ids = new Set(value.ids);
    if (ids.has(id)) ids.delete(id);
    else ids.add(id);
    change({ ids, filtered: false });
  }
  return (
    <fieldset className="png-scope" disabled={busy}>
      <legend>PNG scope</legend>
      <div className="scope-tabs">
        <Button aria-pressed={!part} onClick={() => mode(false)}>
          <FontAwesomeIcon icon={faDiagramProject} />
          Entire
        </Button>
        <Button aria-pressed={part} onClick={() => mode(true)}>
          <FontAwesomeIcon icon={faObjectGroup} />
          Selected part
        </Button>
      </div>
      <p aria-live="polite">
        <b>
          {count} {count === 1 ? "file" : "files"} · {links} {links === 1 ? "link" : "links"}
        </b>{" "}
        · Source excluded
      </p>
      {!part ? (
        <p>All project files and connections, including those hidden by filters.</p>
      ) : (
        <>
          <div className="scope-tabs">
            {focus && (
              <Button onClick={() => change(neighborhood(graph, selected, filtered))}>
                File + neighbors
              </Button>
            )}
            <Button onClick={() => change(fromFilter(filtered))}>Use filtered graph</Button>
            <Button onClick={() => change({ ids: new Set(), filtered: false })}>Clear</Button>
          </div>
          <p>
            {value.filtered
              ? "Using current file and link filters. Editing the list includes all links between checked files."
              : "Includes all connections between checked files."}
          </p>
          <SearchField
            aria-label="Find PNG files"
            placeholder="Find a file or folder"
            value={query}
            onChange={(e) => {
              search(e.target.value);
              more(40);
            }}
          />
          <div className="scope-files" role="group" aria-label="Files in PNG">
            {options.slice(0, limit).map((file) => (
              <label key={file.id}>
                <Checkbox
                  type="checkbox"
                  checked={value.ids.has(file.id)}
                  onChange={() => toggle(file.id)}
                />
                <span>{file.path}</span>
              </label>
            ))}
            {!options.length && <p>No paths match.</p>}
            {limit < options.length && (
              <Button onClick={() => more(limit + 40)}>Show more files</Button>
            )}
          </div>
          {!count && <p role="alert">Select at least one file to download.</p>}
        </>
      )}
    </fieldset>
  );
}
