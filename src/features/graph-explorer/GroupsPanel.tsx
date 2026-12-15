import { useMemo, useState } from "react";
import type { FileNode, GraphFilterState, RelationshipEdge } from "@/core/contracts/types";
import { groupIndex } from "@/core/graph/grouping";
import type { Explorer } from "../navigation/useExplorer";
function LinkList({
  edges,
  title,
  explorer,
}: {
  edges: RelationshipEdge[];
  title: string;
  explorer: Explorer;
}) {
  const [count, more] = useState(75);
  return (
    <>
      <h3>
        {title} ({edges.length})
      </h3>
      {edges.slice(0, count).map((e) => (
        <div key={e.id}>
          <button onClick={() => explorer.link(e.id, true)}>
            {e.source} to {e.target} · {e.kinds.join(", ")} · {e.evidence.length} references
          </button>
        </div>
      ))}
      {edges.length > count && <button onClick={() => more(count + 75)}>More connections</button>}
    </>
  );
}
export function GroupsPanel({ files, explorer }: { files: FileNode[]; explorer: Explorer }) {
  const { filter, setFilter, detail, show, jump, view } = explorer;
  const [limit, more] = useState(100);
  const keys = useMemo(
    () =>
      Array.from(groupIndex(files, filter.groupBy).counts).sort(([a], [b]) => a.localeCompare(b)),
    [files, filter.groupBy],
  );
  const { group, edges } = detail;
  const hidden = new Set(filter.collapsedDirectories);
  const fold = (collapsedDirectories: string[]) =>
    setFilter((p) => ({ ...p, collapsedDirectories, autoGroup: false }));
  const toggle = (k: string) =>
    fold(hidden.has(k) ? [...hidden].filter((d) => d !== k) : [...hidden, k]);
  if (edges) return <LinkList edges={edges} title="Contributing links" explorer={explorer} />;
  if (group)
    return (
      <>
        <h3>
          {group.key} · {group.members.length} files
        </h3>
        <button
          onClick={() => {
            toggle(group.key);
            show(null);
          }}
        >
          Expand group
        </button>{" "}
        <button onClick={() => show("Groups")}>All groups</button>
        <p>Select a file or relationship to reveal its original evidence.</p>
        {group.members.slice(0, limit).map((n) => (
          <div key={n.id}>
            <button onClick={() => jump(n.id)}>{n.path}</button>
          </div>
        ))}
        {limit < group.members.length && (
          <button onClick={() => more(limit + 100)}>More members</button>
        )}
        <LinkList edges={group.internal} title="Internal links" explorer={explorer} />
        <LinkList edges={group.external} title="Boundary links" explorer={explorer} />
      </>
    );
  return (
    <>
      <label>
        Group by
        <select
          value={filter.groupBy}
          onChange={(e) => {
            const groupBy = e.target.value as GraphFilterState["groupBy"];
            setFilter((p) => ({ ...p, groupBy, autoGroup: false, collapsedDirectories: [] }));
          }}
        >
          <option value="folder">Folder</option>
          <option value="package">Package</option>
          <option value="feature">Feature</option>
        </select>
      </label>
      <p>
        Packages use the nearest manifest. Features use directories under features/ or modules/.
        Counts below cover the repository. Folded cards contain matching files. Expanding a parent
        restores child folds.
      </p>
      <div className="explore-row">
        <button disabled={!keys.length} onClick={() => fold(keys.map(([k]) => k))}>
          Fold all
        </button>
        <button onClick={() => fold([])}>Expand all</button>
        <button
          onClick={() =>
            setFilter((p) => ({
              ...p,
              autoGroup: true,
              groupBy: "folder",
              collapsedDirectories: [],
            }))
          }
        >
          Automatic
        </button>
      </div>
      <h3>
        {view.groups.size} visible {view.groups.size === 1 ? "group" : "groups"} ·{" "}
        {view.files.length} matching files · {view.links.length} links
      </h3>
      {[...view.groups.values()].slice(0, limit).map((g) => (
        <div key={g.id}>
          <button onClick={() => show("Groups", { group: g })}>
            Inspect {g.key} ({g.members.length})
          </button>
        </div>
      ))}
      {!keys.length && <p>No matching group roots. Try folders.</p>}
      {keys.slice(0, limit).map(([k, n]) => (
        <div key={k}>
          <button aria-pressed={hidden.has(k)} onClick={() => toggle(k)}>
            {hidden.has(k) ? "Expand" : "Fold"} {k} ({n})
          </button>
        </div>
      ))}
      {limit < keys.length && <button onClick={() => more(limit + 100)}>More groups</button>}
    </>
  );
}
