import { Button } from "@/shared/ui/controls/Button";
import { useConfirmation } from "@/shared/ui/overlays/Confirmation";
import { triggerBrowserDownload } from "@/core/export/download";
import { useState } from "react";

export function ConflictRecovery({ openExport }: { openExport: () => void }) {
  const ask = useConfirmation();
  async function reload() {
    if (
      await ask({
        title: "Reload saved projects?",
        subject: "Unsaved work in this tab",
        detail:
          "Reload closes the open map and discards unsaved edits. Other tabs, saved records and downloaded copies stay intact. Export anything you need first.",
        action: "Reload projects",
      })
    )
      window.location.reload();
  }
  return (
    <div className="ws-actions conflict-action">
      <Button variant="primary" onClick={openExport}>
        Export open project
      </Button>
      <Button onClick={reload}>Reload saved projects</Button>
    </div>
  );
}

// Draft files are intentionally separate from importable graph snapshots.
export function DraftBackup({ kind, data }: { kind: "view" | "decision"; data: unknown }) {
  const [result, set] = useState("");
  function save() {
    try {
      triggerBrowserDownload(
        "repograph-" + kind + "-draft.json",
        JSON.stringify({ kind, created: new Date().toISOString(), draft: data }, null, 2),
        "application/json",
      );
      set("Draft download requested.");
    } catch {
      set("Download unavailable. Copy your text before refreshing.");
    }
  }
  return (
    <span className="draft-backup">
      <Button onClick={save}>Download {kind} draft</Button>
      Private notes and file references may be included. Keep this JSON for manual recovery.{" "}
      {result}
    </span>
  );
}
