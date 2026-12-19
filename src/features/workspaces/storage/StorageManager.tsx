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
  const [busy, lock] = useState(false),
    [error, warn] = useState("");
  const { items, books, damaged, refresh, status } = catalog;
  const total =
    items.reduce((n, item) => n + item.estimatedBytes, 0) +
    new Blob([...books.values()].map((b) => JSON.stringify(b))).size;
  async function remove(title: string, action: () => Promise<void>) {
    if (!window.confirm(title)) return;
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
        <button disabled={busy || status === "loading"} onClick={refresh}>
          Refresh storage
        </button>
      </div>
      {status === "loading" ? (
        <p>Reading saved projects...</p>
      ) : status === "error" ? (
        <p role="alert">
          {catalog.problem || "Browser storage unavailable. Retry when permissions allow."}
        </p>
      ) : (
        <>
          <StorageMeter bytes={total} />
          <p>
            Export analysis omits source text. Export views includes private notes. Open a project
            to make a source-inclusive snapshot.
          </p>
          <fieldset className="ws-stack min-w-0" disabled={busy || job.busy}>
            {items.map((item) => (
              <div className="ws-project" key={item.id}>
                <div>
                  {item.name} · {formatBytes(item.estimatedBytes)}
                </div>
                <div className="ws-actions">
                  <button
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
                  </button>
                  {books.get(item.id)?.views.length ? (
                    <button
                      onClick={() =>
                        job.download(
                          "-" + safe(item.name) + "-views.json",
                          exportViews(item.name, books.get(item.id)?.views ?? []),
                          "application/json",
                        )
                      }
                    >
                      Export views
                    </button>
                  ) : null}
                  <button
                    onClick={() =>
                      remove(
                        "Delete " +
                          item.name +
                          ", its views, decisions and recovery draft from this browser?",
                        () => deleteSavedWorkspace(item.id),
                      )
                    }
                  >
                    Delete project
                  </button>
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
                <button
                  onClick={() =>
                    remove(
                      "Permanently remove this damaged record and any dependent views and decisions?",
                      () => removeDamaged(key),
                    )
                  }
                >
                  Remove damaged record
                </button>
              </div>
            ))}
          </fieldset>
        </>
      )}
      {error || job.error ? (
        <p role="alert">{error || job.error}</p>
      ) : (
        <p role="status">{job.status}</p>
      )}
      {job.busy && <button onClick={job.cancel}>Cancel export</button>}
    </section>
  );
}
function safe(name: string) {
  return name.replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 60) || "project";
}
