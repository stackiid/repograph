import { GraphLoader } from "@/shared/ui/feedback/GraphLoader";
import { Button } from "@/shared/ui/controls/Button";
import { Notification } from "@/shared/ui/feedback/Notification";
import { useConfirmation } from "@/shared/ui/overlays/Confirmation";
import { useState } from "react";
import type { useCatalog } from "../useCatalog";
import { deleteSavedWorkspace } from "@/core/persistence/indexedDbStore";
import { damagedLabel, removeDamaged } from "@/core/persistence/repair";
import { exportViews } from "@/core/persistence/views/actions";
import { formatBytes } from "@/shared/ui/IconMeta";
import { describeFailure } from "@/core/diagnostics/operationError";
import { useExport } from "@/features/export/useExport";
import { StorageMeter } from "./StorageMeter";

export function StorageManager({ catalog }: { catalog: ReturnType<typeof useCatalog> }) {
  const ask = useConfirmation();
  const [busy, lock] = useState(false),
    [error, warn] = useState("");
  const { items, books, damaged, refresh, status } = catalog;
  const total =
    items.reduce((n, item) => n + item.estimatedBytes, 0) +
    new Blob([...books.values()].map((b) => JSON.stringify(b))).size;
  async function remove(subject: string, damaged: boolean, action: () => Promise<void>) {
    if (
      !(await ask(
        damaged
          ? {
              title: "Remove damaged record?",
              subject,
              detail:
                "This permanently removes the record and dependent views and decisions. Reimport a valid ZIP or snapshot to recover a project.",
              action: "Remove record",
            }
          : {
              title: "Delete saved project?",
              subject,
              detail:
                "This permanently removes the project, retained source, views, decisions and recovery draft from this browser.",
              action: "Delete project",
            },
      ))
    )
      return;
    lock(true);
    warn("");
    try {
      await action();
      await refresh();
    } catch (e) {
      warn(describeFailure(e));
    } finally {
      lock(false);
    }
  }
  const job = useExport("repograph");
  return (
    <section className="ws-ui ws-stack" aria-label="Storage manager">
      <div className="ws-row">
        <h3>Storage manager</h3>
        <Button busy={busy || job.busy} disabled={busy || status === "loading"} onClick={refresh}>
          Refresh storage
        </Button>
      </div>
      {status === "loading" ? (
        <p>
          <GraphLoader />
          Reading saved projects...
        </p>
      ) : status === "error" ? (
        <Notification as="p" role="alert">
          {catalog.problem || "Browser storage unavailable. Retry when permissions allow."}
        </Notification>
      ) : (
        <>
          <StorageMeter bytes={total} />
          <p>
            Export analysis omits source text. Export views includes private notes. Open a project
            to make a source-inclusive snapshot. Back up views and decisions separately. Deleting
            local data leaves downloads and the original ZIP intact.
          </p>
          <fieldset className="ws-stack min-w-0" disabled={busy || job.busy}>
            {items.map((item) => (
              <div className="ws-project" key={item.id}>
                <div>
                  {item.name} · {formatBytes(item.estimatedBytes)}
                </div>
                <div className="ws-actions">
                  <Button
                    onClick={() =>
                      job.run(
                        {
                          kind: "json",
                          graph: { ...item.graph, sourceContents: {} },
                          includeSource: false,
                        },
                        "-" + safe(item.name) + ".repograph.json",
                      )
                    }
                  >
                    Export analysis
                  </Button>
                  {books.get(item.id)?.views.length ? (
                    <Button
                      onClick={() =>
                        job.download(
                          "-" + safe(item.name) + "-views.json",
                          exportViews(item.name, books.get(item.id)?.views ?? []),
                          "application/json",
                        )
                      }
                    >
                      Export views
                    </Button>
                  ) : null}
                  <Button
                    onClick={() => remove(item.name, false, () => deleteSavedWorkspace(item.id))}
                  >
                    Delete project
                  </Button>
                </div>
              </div>
            ))}
            {damaged.length > 0 && (
              <p>
                Damaged records are kept until you remove them. Reimport from a valid ZIP or
                snapshot to recover a project.
              </p>
            )}
            {damaged.map((key, i) => (
              <div className="ws-row" key={i}>
                <span>{damagedLabel(key, i)}</span>
                <Button
                  onClick={() => remove(damagedLabel(key, i), true, () => removeDamaged(key))}
                >
                  Remove damaged record
                </Button>
              </div>
            ))}
          </fieldset>
        </>
      )}
      {error || job.error ? (
        <Notification as="p" role="alert">
          {error || job.error}
        </Notification>
      ) : (
        <Notification as="p" role="status">
          {job.status}
        </Notification>
      )}
      {job.busy && <Button onClick={job.cancel}>Cancel export</Button>}
    </section>
  );
}
function safe(name: string) {
  return name.replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 60) || "project";
}
