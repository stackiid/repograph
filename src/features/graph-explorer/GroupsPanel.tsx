import { Button } from "@/shared/ui/controls/Button";
import { Select, Choice } from "@/shared/ui/controls/Select";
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
          <Button onClick={() => explorer.link(e.id, true)}>
            {e.source} to {e.target} · {e.kinds.join(", ")} · {e.evidence.length} references
          </Button>
        </div>
      ))}
      {edges.length > count && <Button onClick={() => more(count + 75)}>More connections</Button>}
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
        <Button
          onClick={() => {
            toggle(group.key);
            show(null);
          }}
        >
          Expand group
        </Button>{" "}
        <Button onClick={() => show("Groups")}>All groups</Button>
        <p>Select a file or relationship to reveal its original evidence.</p>
        {group.members.slice(0, limit).map((n) => (
          <div key={n.id}>
            <Button onClick={() => jump(n.id)}>{n.path}</Button>
          </div>
        ))}
        {limit < group.members.length && (
          <Button onClick={() => more(limit + 100)}>More members</Button>
        )}
        <LinkList edges={group.internal} title="Internal links" explorer={explorer} />
        <LinkList edges={group.external} title="Boundary links" explorer={explorer} />
      </>
    );
  return (
    <>
      <label>
        Group by
        <Select
          value={filter.groupBy}
          onValueChange={(choiceValue) => {
            const groupBy = choiceValue as GraphFilterState["groupBy"];
            setFilter((p) => ({ ...p, groupBy, autoGroup: false, collapsedDirectories: [] }));
          }}
        >
          <Choice value="folder">Folder</Choice>
          <Choice value="package">Package</Choice>
          <Choice value="feature">Feature</Choice>
        </Select>
      </label>
      <p>
        Packages use the nearest manifest. Features use directories under features/ or modules/.
        Counts below cover the repository. Folded cards contain matching files. Expanding a parent
        restores child folds.
      </p>
      <div className="explore-row">
        <Button disabled={!keys.length} onClick={() => fold(keys.map(([k]) => k))}>
          Fold all
        </Button>
        <Button onClick={() => fold([])}>Expand all</Button>
        <Button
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
        </Button>
      </div>
      <h3>
        {view.groups.size} visible {view.groups.size === 1 ? "group" : "groups"} ·{" "}
        {view.files.length} matching files · {view.links.length} links
      </h3>
      {[...view.groups.values()].slice(0, limit).map((g) => (
        <div key={g.id}>
          <Button onClick={() => show("Groups", { group: g })}>
            Inspect {g.key} ({g.members.length})
          </Button>
        </div>
      ))}
      {!keys.length && <p>No matching group roots. Try folders.</p>}
      {keys.slice(0, limit).map(([k, n]) => (
        <div key={k}>
          <Button aria-pressed={hidden.has(k)} onClick={() => toggle(k)}>
            {hidden.has(k) ? "Expand" : "Fold"} {k} ({n})
          </Button>
        </div>
      ))}
      {limit < keys.length && <Button onClick={() => more(limit + 100)}>More groups</Button>}
    </>
  );
}
