import { Form } from "@/shared/ui/controls/Form";
import { Select, Choice } from "@/shared/ui/controls/Select";
import { Input } from "@/shared/ui/controls/Input";
import { TextArea } from "@/shared/ui/controls/TextArea";
import { Button } from "@/shared/ui/controls/Button";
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
    <Form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div className="ins-grid">
        <label>
          Entry type
          <Select
            value={d.kind}
            onValueChange={(choiceValue) =>
              change({ ...d, kind: choiceValue === "Note" ? "Note" : "Decision" })
            }
          >
            <Choice>Decision</Choice>
            <Choice>Note</Choice>
          </Select>
        </label>
        <label>
          Entry title
          <Input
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
        <TextArea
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
          <Select
            value={d.module ?? ""}
            onValueChange={(choiceValue) => change({ ...d, module: choiceValue || null })}
          >
            <Choice value="">No module</Choice>
            {missing && <Choice value={d.module ?? ""}>Missing · {d.module}</Choice>}
            {files.map((f) => (
              <Choice key={f.id} value={f.id}>
                {f.path}
              </Choice>
            ))}
          </Select>
        </label>
        <label>
          Linked view
          <Select
            value={d.view ?? ""}
            onValueChange={(choiceValue) => change({ ...d, view: choiceValue || null })}
          >
            <Choice value="">No saved view</Choice>
            {views.map((v) => (
              <Choice key={v.name}>{v.name}</Choice>
            ))}
          </Select>
        </label>
      </div>
      <div className="ins-actions">
        <Button variant="primary" className="rg-primary" type="submit">
          {d.id ? "Save entry changes" : "Save entry"}
        </Button>
        <Button type="button" onClick={() => change(blank())}>
          {d.id ? "Cancel edit" : "Clear draft"}
        </Button>
      </div>
    </Form>
  );
}
