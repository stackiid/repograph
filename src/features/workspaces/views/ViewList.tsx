import type { SavedView } from "@/core/persistence/views/schema";
import { layouts } from "@/core/graph/layoutEngine";
export function ViewList({
  views,
  apply,
  edit,
  remove,
}: {
  views: SavedView[];
  apply: (v: SavedView) => void;
  edit: (v: SavedView) => void;
  remove: (v: SavedView) => void;
}) {
  if (!views.length) return <p>No named views yet.</p>;
  return (
    <>
      {views.map((view) => (
        <article key={view.name} className="ws-project">
          <div className="ws-row">
            <h4>{view.name}</h4>
            <button onClick={() => apply(view)}>Apply</button>
            <button onClick={() => edit(view)}>Edit</button>
            <button onClick={() => remove(view)}>Delete</button>
          </div>
          <p>
            {layouts[view.layout]} · {view.filter.searchQuery || "No search"} ·{" "}
            {view.selected ?? view.edge ?? "No selection"}
          </p>
          {view.notes && <div style={{ whiteSpace: "pre-wrap" }}>{view.notes}</div>}
          {view.tags.length > 0 && <p>{view.tags.map((t) => "#" + t).join(" ")}</p>}
        </article>
      ))}
    </>
  );
}
