import type { Decision } from "@/core/decisions/records";
import type { FileNode } from "@/core/contracts/types";
import type { SavedView } from "@/core/persistence/views/schema";
export type Draft = Omit<Decision, "updatedAt">;
export const blank = (): Draft => ({
  id: "",
  title: "",
  kind: "Decision",
  body: "",
  module: null,
  view: null,
});
export function DecisionEditor({
  value: d,
  change,
  files,
  views,
  save,
}: {
  value: Draft;
  change: (d: Draft) => void;
  files: FileNode[];
  views: SavedView[];
  save: () => void;
}) {
  const missing = d.module && !files.some((f) => f.id === d.module);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="ins-grid">
        <label>
          Entry type
          <select
            value={d.kind}
            onChange={(e) =>
              change({ ...d, kind: e.target.value === "Note" ? "Note" : "Decision" })
            }
          >
            <option>Decision</option>
            <option>Note</option>
          </select>
        </label>
        <label>
          Entry title
          <input
            id="rg-entry-title"
            maxLength={120}
            required
            value={d.title}
            onChange={(e) => change({ ...d, title: e.target.value })}
          />
        </label>
      </div>
      <label>
        Markdown text
        <textarea
          rows={5}
          required
          maxLength={16384}
          value={d.body}
          placeholder="Describe the context, your decision and its consequences."
          onChange={(e) => change({ ...d, body: e.target.value })}
        />
      </label>
      <div className="ins-grid">
        <label>
          Linked module
          <select
            value={d.module ?? ""}
            onChange={(e) => change({ ...d, module: e.target.value || null })}
          >
            <option value="">No module</option>
            {missing && <option value={d.module ?? ""}>Missing · {d.module}</option>}
            {files.map((f) => (
              <option key={f.id} value={f.id}>
                {f.path}
              </option>
            ))}
          </select>
        </label>
        <label>
          Linked view
          <select
            value={d.view ?? ""}
            onChange={(e) => change({ ...d, view: e.target.value || null })}
          >
            <option value="">No saved view</option>
            {views.map((v) => (
              <option key={v.name}>{v.name}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="ins-actions">
        <button className="rg-primary" type="submit">
          {d.id ? "Save entry changes" : "Save entry"}
        </button>
        <button type="button" onClick={() => change(blank())}>
          {d.id ? "Cancel edit" : "Clear draft"}
        </button>
      </div>
    </form>
  );
}
