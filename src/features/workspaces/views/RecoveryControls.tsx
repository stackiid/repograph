import type { SavedView } from "@/core/persistence/views/schema";
export function RecoveryControls({
  draft,
  active,
  toggle,
  recover,
  discard,
}: {
  draft: SavedView | null;
  active: boolean;
  toggle: (active: boolean) => void;
  recover: (view: SavedView) => void;
  discard: () => void;
}) {
  return (
    <div className="ws-stack">
      <label className="ws-inline">
        <input
          type="checkbox"
          checked={active}
          onChange={(e) => {
            if (
              e.target.checked &&
              draft &&
              !window.confirm("Replace the previous recovery draft with the current view?")
            )
              return;
            toggle(e.target.checked);
          }}
        />
        Autosave view recovery for this session
      </label>
      <p>
        After a short pause, save filters, selection, layout and current form text. Save project
        changes separately. Recovery never stores new source.
      </p>
      {draft && (
        <div className="ws-actions">
          <small>{new Date(draft.updatedAt).toLocaleString()}</small>
          <button
            onClick={() => {
              toggle(false);
              recover(draft);
            }}
          >
            Recover view
          </button>
          <button
            onClick={() => {
              if (window.confirm("Delete the recovery draft and stop autosave?")) {
                toggle(false);
                discard();
              }
            }}
          >
            Discard draft
          </button>
        </div>
      )}
    </div>
  );
}
