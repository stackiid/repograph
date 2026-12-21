import { Form } from "@/shared/ui/controls/Form";
import { Input } from "@/shared/ui/controls/Input";
import { TextArea } from "@/shared/ui/controls/TextArea";
import { Checkbox } from "@/shared/ui/controls/Checkbox";
import { Button } from "@/shared/ui/controls/Button";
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
    <Form
      className="ws-stack"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <label>
        View name
        <Input
          required
          maxLength={80}
          value={form.name}
          onChange={(e) => edit({ ...form, name: e.target.value })}
        />
      </label>
      <label>
        Notes
        <TextArea
          rows={3}
          maxLength={4096}
          value={form.notes}
          onChange={(e) => edit({ ...form, notes: e.target.value })}
        />
      </label>
      <label>
        Tags (comma separated)
        <Input
          maxLength={510}
          value={form.tags}
          onChange={(e) => edit({ ...form, tags: e.target.value })}
        />
      </label>
      {form.original && (
        <label className="ws-inline">
          <Checkbox
            type="checkbox"
            checked={form.capture}
            onChange={(e) => edit({ ...form, capture: e.target.checked })}
          />
          Replace filters, layout and selection with the current view
        </label>
      )}
      <div className="ws-actions">
        <Button variant="primary" disabled={busy} type="submit" className="ws-accent">
          {form.original ? "Save changes" : "Save view"}
        </Button>
        <Button type="button" onClick={() => edit(blank())}>
          {form.original ? "Cancel edit" : "Reset form"}
        </Button>
      </div>
    </Form>
  );
}
