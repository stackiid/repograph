import { Checkbox } from "@/shared/ui/controls/Checkbox";
import { Button } from "@/shared/ui/controls/Button";
import { useConfirmation } from "@/shared/ui/overlays/Confirmation";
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
  const ask = useConfirmation();
  return (
    <div className="ws-stack recovery-box">
      <label className="ws-inline">
        <Checkbox
          type="checkbox"
          checked={active}
          onChange={async (e) => {
            const checked = e.currentTarget.checked;
            if (
              checked &&
              draft &&
              !(await ask({
                title: "Replace recovery draft?",
                subject: draft.name || "Previous draft",
                detail:
                  "Autosave will overwrite the previous draft with the current view and form text.",
                action: "Replace draft",
              }))
            )
              return;
            toggle(checked);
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
          <Button
            onClick={() => {
              toggle(false);
              recover(draft);
            }}
          >
            Recover view
          </Button>
          <Button
            onClick={async () => {
              if (
                await ask({
                  title: "Discard recovery draft?",
                  subject: draft.name || "Current draft",
                  detail: "Autosave stops and the draft is deleted. Named views stay available.",
                  action: "Discard draft",
                })
              ) {
                toggle(false);
                discard();
              }
            }}
          >
            Discard draft
          </Button>
        </div>
      )}
    </div>
  );
}
