import { useMemo, useState } from "react";
import { extensions } from "@/core/extensions/builtins";
import { facts, execute } from "@/core/extensions/run";
import { triggerBrowserDownload } from "@/core/export/download";
import type { InsightProps } from "../insights/common";
import { Records } from "../insights/common";
export function ExtensionsPanel({
  graph,
  select,
  mark,
}: InsightProps & { mark: (ids: Map<string, string>) => void }) {
  const [error, warn] = useState("");
  const outputs = useMemo(() => {
    const input = facts(graph);
    return extensions.installed.map((ext) => ({ ext, out: execute(ext, input) }));
  }, [graph]);
  return (
    <>
      <h3>Local extensions · API 1</h3>
      <p>
        Only reviewed code bundled at build time can run here. Parser adapters run during import.
        Badges use the complete graph, even when a folder is collapsed.
      </p>
      {extensions.rejected.map((message) => (
        <p role="alert" key={message}>
          {message}
        </p>
      ))}
      {error && <p role="alert">{error}</p>}
      {outputs.map(({ ext, out }) => (
        <div className="ins-record" key={ext.id}>
          <strong>{ext.title}</strong> · {ext.kind}
          {out.kind === "text" && <p>{out.message}</p>}
          {out.kind === "error" && <p role="alert">{out.message}</p>}
          {out.kind === "marks" && (
            <>
              {!out.badges.length && <p>No files match this overlay.</p>}
              <div className="ins-actions">
                <button
                  disabled={!out.badges.length}
                  onClick={() => mark(new Map(out.badges.map((b) => [b.id, b.label])))}
                >
                  Highlight on graph
                </button>
                <button onClick={() => mark(new Map())}>Clear overlay</button>
              </div>
              <details>
                <summary>Marked files ({out.badges.length})</summary>
                <Records
                  items={out.badges}
                  render={(b) => (
                    <button onClick={() => select(b.id)}>
                      {b.id} · {b.label}
                    </button>
                  )}
                />
              </details>
            </>
          )}
          {out.kind === "json" && (
            <>
              <pre>{out.content}</pre>
              <button
                onClick={() => {
                  try {
                    triggerBrowserDownload(ext.id + ".json", out.content, "application/json");
                    warn("");
                  } catch {
                    warn("Download unavailable. Check your browser settings.");
                  }
                }}
              >
                Download {ext.title} JSON
              </button>
            </>
          )}
        </div>
      ))}
    </>
  );
}
