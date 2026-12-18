import type { SavedView } from "@/core/persistence/views/schema";
export type Editor = {
  name: string;
  notes: string;
  tags: string;
  original?: SavedView;
  capture: boolean;
};
export const blank = (): Editor => ({ name: "", notes: "", tags: "", capture: true });
export const editForm = (v: SavedView): Editor => ({
  name: v.name,
  notes: v.notes,
  tags: v.tags.join(", "),
  original: v,
  capture: false,
});
export function ViewEditor({
  form,
  edit,
  submit,
  busy,
}: {
  busy: boolean;
  form: Editor;
  edit: (f: Editor) => void;
  submit: () => void;
}) {
  return (
    <form
      className="ws-stack"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <label>
        View name
        <input
          required
          maxLength={80}
          value={form.name}
          onChange={(e) => edit({ ...form, name: e.target.value })}
        />
      </label>
      <label>
        Notes
        <textarea
          rows={3}
          maxLength={4096}
          value={form.notes}
          onChange={(e) => edit({ ...form, notes: e.target.value })}
        />
      </label>
      <label>
        Tags (comma separated)
        <input
          maxLength={510}
          value={form.tags}
          onChange={(e) => edit({ ...form, tags: e.target.value })}
        />
      </label>
      {form.original && (
        <label className="ws-inline">
          <input
            type="checkbox"
            checked={form.capture}
            onChange={(e) => edit({ ...form, capture: e.target.checked })}
          />
          Replace filters, layout and selection with the current view
        </label>
      )}
      <div className="ws-actions">
        <button disabled={busy} type="submit" className="ws-accent">
          {form.original ? "Save changes" : "Save view"}
        </button>
        <button type="button" onClick={() => edit(blank())}>
          {form.original ? "Cancel edit" : "Reset form"}
        </button>
      </div>
    </form>
  );
}
