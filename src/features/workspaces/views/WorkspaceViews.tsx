import { useRecovery } from "./useRecovery";
import { RecoveryControls } from "./RecoveryControls";
import { useMemo, useState } from "react";
import type { SavedView, ViewBook, ViewState } from "@/core/persistence/views/schema";
import { emptyBook } from "@/core/persistence/views/schema";
import { exportViews } from "@/core/persistence/views/actions";
import { triggerBrowserDownload } from "@/core/export/download";
import { describeFailure } from "@/core/diagnostics/operationError";
import { ViewDialog } from "./ViewDialog";
import { ViewEditor, blank, editForm } from "./ViewEditor";
import { ViewList } from "./ViewList";
import { useViewBook } from "./useViewBook";

interface Props {
  storageError: string | null;
  id: string;
  name: string;
  saved: boolean;
  data?: ViewBook;
  update: (id: string, b: ViewBook) => void;
  state: ViewState;
  apply: (v: SavedView) => void;
  saveProject: () => Promise<void>;
  refresh: () => void;
}
export function WorkspaceViews({
  storageError,
  id,
  name,
  saved,
  data,
  update,
  state,
  apply,
  saveProject,
  refresh,
}: Props) {
  const book = useMemo(() => data ?? emptyBook(), [data]);
  const [open, setOpen] = useState(false),
    [form, edit] = useState(blank);
  const write = useViewBook(id, book, update);
  const { busy, error, status, commit, warn, say } = write;
  const recovery = useRecovery(saved, state, form, write);
  const close = () => setOpen(false);
  const show = (v: SavedView) => {
    apply(v);
    close();
  };
  function submit() {
    const tags = [
      ...new Set(
        form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      ),
    ];
    if (!form.name.trim() || tags.length > 12 || tags.some((tag) => tag.length > 40)) {
      warn("Use a name and up to 12 tags of 40 characters each.");
      return;
    }
    const { filter, layout, selected, edge } =
      form.original && !form.capture ? form.original : state;
    const view = {
      filter,
      layout,
      selected,
      edge,
      name: form.name.trim(),
      tags,
      notes: form.notes,
      updatedAt: new Date().toISOString(),
    };
    void commit({ kind: "save", view, previous: form.original?.name }, "View saved.").then((ok) => {
      if (ok) edit(blank());
    });
  }
  function download() {
    try {
      triggerBrowserDownload(
        "repograph-views.json",
        exportViews(name, book.views),
        "application/json",
      );
      warn("");
      say("View download requested.");
    } catch (err) {
      warn(describeFailure(err));
    }
  }
  return (
    <>
      <button aria-label="Saved views" onClick={() => setOpen(true)}>
        Saved views{recovery.active ? " · Auto" : ""}
      </button>
      {!open && error && <span role="alert">{error}</span>}
      {open && (
        <ViewDialog close={close}>
          {!saved ? (
            <>
              <p>
                Save the project first to attach views to it. Save includes available source text in
                this browser.
              </p>
              {storageError && <p role="alert">{storageError}</p>}
              <button
                onClick={async () => {
                  await saveProject();
                }}
              >
                Save project locally
              </button>
            </>
          ) : (
            <>
              <p>
                Capture filters, layout and selection. Notes, tags and searches are private to this
                browser until you export views.
              </p>
              {error ? (
                <div role="alert">
                  {error}{" "}
                  <button
                    onClick={() => {
                      refresh();
                      warn("");
                    }}
                  >
                    Refresh views
                  </button>
                </div>
              ) : (
                <span role="status">
                  {busy ? "Saving..." : recovery.pending ? "Recovery draft pending..." : status}
                </span>
              )}
              <ViewEditor form={form} edit={edit} submit={submit} busy={busy} />
              <fieldset disabled={busy} className="ws-stack min-w-0">
                <RecoveryControls
                  draft={book.draft}
                  active={recovery.active}
                  toggle={recovery.setActive}
                  recover={(v) => {
                    edit({ ...editForm(v), original: undefined, capture: true });
                    show(v);
                  }}
                  discard={() => void commit({ kind: "recover", draft: null }, "Draft discarded.")}
                />
                <div className="ws-row">
                  <h3>Named views · {book.views.length}</h3>
                  {book.views.length > 0 && <button onClick={download}>Export views</button>}
                </div>
                <ViewList
                  views={book.views}
                  apply={show}
                  edit={(v) => {
                    edit(editForm(v));
                    say("Editing " + v.name);
                  }}
                  remove={(v) => {
                    if (
                      window.confirm(
                        'Delete view "' +
                          v.name +
                          '" and its annotations? Linked decisions will remain without the view link.',
                      )
                    )
                      void commit({ kind: "delete", name: v.name }, "View deleted.").then((ok) => {
                        if (ok && form.original?.name === v.name) edit(blank());
                      });
                  }}
                />
              </fieldset>
            </>
          )}
        </ViewDialog>
      )}
    </>
  );
}
