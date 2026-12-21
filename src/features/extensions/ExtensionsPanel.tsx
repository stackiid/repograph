import { Notification } from "@/shared/ui/feedback/Notification";
import { Button } from "@/shared/ui/controls/Button";
import { Disclosure } from "@/shared/ui/navigation/Disclosure";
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
        <Notification as="p" role="alert" key={message}>
          {message}
        </Notification>
      ))}
      {error && (
        <Notification as="p" role="alert">
          {error}
        </Notification>
      )}
      {outputs.map(({ ext, out }) => (
        <div className="ins-record" key={ext.id}>
          <strong>{ext.title}</strong> · {ext.kind}
          {out.kind === "text" && <p>{out.message}</p>}
          {out.kind === "error" && (
            <Notification as="p" role="alert">
              {out.message}
            </Notification>
          )}
          {out.kind === "marks" && (
            <>
              {!out.badges.length && <p>No files match this overlay.</p>}
              <div className="ins-actions">
                <Button
                  disabled={!out.badges.length}
                  onClick={() => mark(new Map(out.badges.map((b) => [b.id, b.label])))}
                >
                  Highlight on graph
                </Button>
                <Button onClick={() => mark(new Map())}>Clear overlay</Button>
              </div>
              <Disclosure>
                <summary>Marked files ({out.badges.length})</summary>
                <Records
                  items={out.badges}
                  render={(b) => (
                    <Button onClick={() => select(b.id)}>
                      {b.id} · {b.label}
                    </Button>
                  )}
                />
              </Disclosure>
            </>
          )}
          {out.kind === "json" && (
            <>
              <pre>{out.content}</pre>
              <Button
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
              </Button>
            </>
          )}
        </div>
      ))}
    </>
  );
}
