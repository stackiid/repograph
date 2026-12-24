import { DraftBackup } from "../workspaces/ConflictRecovery";
import { GraphLoader } from "@/shared/ui/feedback/GraphLoader";
import { Notification } from "@/shared/ui/feedback/Notification";
import { Button } from "@/shared/ui/controls/Button";
import { SearchField } from "@/shared/ui/controls/SearchField";
import { useConfirmation } from "@/shared/ui/overlays/Confirmation";
import { useMemo, useState } from "react";
import { emptyBook, type ViewBook, type SavedView } from "@/core/persistence/views/schema";
import { findEntries, type Decision } from "@/core/decisions/records";
import { exportEntry } from "@/core/decisions/markdown";
import { useViewBook } from "../workspaces/views/useViewBook";
import { triggerBrowserDownload } from "@/core/export/download";
import { type InsightProps, Records } from "../insights/common";
import { blank, DecisionEditor, type Draft } from "./DecisionEditor";
export interface DecisionContext {
  linked: boolean;
  data?: ViewBook;
  update: (id: string, v: ViewBook) => void;
  apply: (v: SavedView) => void;
  refresh: () => void;
}
export function DecisionsPanel({
  graph,
  select,
  context: c,
}: InsightProps & { context: DecisionContext }) {
  const ask = useConfirmation();
  const [d, set] = useState<Draft>(blank),
    [term, search] = useState("");
  const book = useMemo(() => c.data ?? emptyBook(), [c.data]);
  const { commit, busy, error, status, warn, say } = useViewBook(graph.id, book, c.update);
  const items = findEntries(book.journal?.items ?? [], term);
  function change(next: Draft) {
    set(next);
    warn("");
    say("");
  }
  async function save() {
    const entry = {
      ...d,
      title: d.title.trim(),
      updatedAt: new Date().toISOString(),
      id: d.id || "entry-" + (book.revision + 1),
    };
    if (await commit({ kind: "record", entry, editing: !!d.id }, "Entry saved locally.")) {
      set(blank());
      search("");
    }
  }
  async function remove(e: Decision) {
    if (
      (await ask({
        title: "Delete entry?",
        subject: e.title,
        detail: "This removes the entry and its module and view links. The linked items are kept.",
        action: "Delete entry",
      })) &&
      (await commit({ kind: "remove-record", id: e.id }, "Entry deleted."))
    )
      if (d.id === e.id) set(blank());
  }
  function download(e: Decision) {
    try {
      triggerBrowserDownload(
        "repograph-" + e.id + ".md",
        exportEntry(e),
        "text/markdown;charset=utf-8",
      );
      warn("");
      say("Markdown download requested.");
    } catch {
      warn("Could not export this entry. Check browser download settings.");
    }
  }
  if (!c.linked)
    return (
      <p>
        Save this project using Save in the toolbar before attaching local decisions. Saving
        includes available source in this browser.
      </p>
    );
  return (
    <>
      <h3>Architecture decisions and notes</h3>
      <p>
        Write your own rationale. Entries stay with this saved project. Closing the editor discards
        unsaved text. Only Export Markdown includes these entries. HTML and link syntax are escaped
        in the file.
      </p>
      <fieldset disabled={busy}>
        <legend>{d.id ? "Edit entry" : "New entry"}</legend>
        <DecisionEditor
          value={d}
          change={change}
          files={graph.nodes}
          views={book.views}
          save={() => void save()}
        />
        <Notification as="p" role="status">
          {busy && <GraphLoader />} {busy ? "Saving…" : status}
        </Notification>
        {error && (
          <Notification as="p" role="alert">
            {error} <DraftBackup kind="decision" data={d} />
            <Button
              onClick={() => {
                c.refresh();
                warn("");
              }}
            >
              Refresh local data
            </Button>
          </Notification>
        )}
        <label>
          Search entries
          <SearchField
            type="search"
            value={term}
            maxLength={256}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <Records
          items={items}
          empty="No matching entries."
          render={(e) => {
            const linked = book.views.find((v) => v.name === e.view);
            return (
              <>
                <strong>{e.title}</strong> · {e.kind} · {e.updatedAt}
                <pre>{e.body}</pre>
                <div className="ins-actions">
                  {e.module &&
                    (graph.nodes.some((n) => n.id === e.module) ? (
                      <Button onClick={() => e.module && select(e.module)}>
                        Module · {e.module}
                      </Button>
                    ) : (
                      <span>Missing module · {e.module}</span>
                    ))}
                  {linked && <Button onClick={() => c.apply(linked)}>View · {linked.name}</Button>}
                  <Button
                    onClick={() => {
                      change(e);
                      document.getElementById("rg-entry-title")?.focus();
                    }}
                  >
                    Edit entry
                  </Button>
                  <Button onClick={() => download(e)}>Export Markdown</Button>
                  <Button onClick={() => void remove(e)}>Delete entry</Button>
                </div>
              </>
            );
          }}
        />
      </fieldset>
    </>
  );
}
