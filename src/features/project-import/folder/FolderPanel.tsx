import { CloseButton } from "@/shared/ui/controls/CloseButton";
import { createPortal } from "react-dom";
import { useState, useMemo } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFolderOpen, faRotate, faCodeBranch } from "@fortawesome/free-solid-svg-icons";
import { Button } from "@/shared/ui/controls/Button";
import { Input } from "@/shared/ui/controls/Input";
import { TextArea } from "@/shared/ui/controls/TextArea";
import { Checkbox } from "@/shared/ui/controls/Checkbox";
import { Dialog } from "@/shared/ui/overlays/Dialog";
import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { useDialogFocus } from "@/shared/hooks/useDialogFocus";
import { folderScope, rulesFor } from "@/core/archive/folder";
import type { FolderFlow } from "./useFolders";
import "./folder.css";

const mib = (n: number) =>
  n < 1024
    ? n + " B"
    : n < 1048576
      ? Math.ceil(n / 1024) + " KiB"
      : +(n / 1048576).toFixed(2) + " MiB";
function Scope({ f }: { f: FolderFlow }) {
  const { inventory, updating } = f.preview!;
  const defaults = updating ? f.current?.rules : undefined;
  const [hidden, include] = useState(defaults?.includeHidden ?? false);
  const [pattern, edit] = useState(defaults?.lines.join("\n") ?? "");
  const result = useMemo(() => {
    try {
      const rules = rulesFor(pattern, hidden);
      return { rules, plan: folderScope(inventory, f.options, rules) };
    } catch (e) {
      return { error: (e as Error).message };
    }
  }, [inventory, f.options, pattern, hidden]);
  const { plan } = result;
  return (
    <>
      <span className="folder-label">Read only · This session</span>
      <h2>Review folder</h2>
      <p>
        <strong>{inventory.root}</strong> · {inventory.entries.length} entries
        {updating ? " · Replacing the active revision" : ""}
      </p>
      {!f.preview?.source || !("handle" in f.preview.source) ? (
        <p>
          Selected files are a snapshot. Choose the same root again to refresh. Confirm its identity
          before replacing a map.
        </p>
      ) : (
        <p>Refresh reads this directory again. Closing the session disconnects it.</p>
      )}
      {plan ? (
        <>
          <div className="folder-kpis" role="status">
            {[
              [plan.sources, "Eligible"],
              [mib(plan.bytes), "Source size"],
              [plan.metadata, "Metadata only"],
              [plan.ignored, "Excluded"],
            ].map(([value, label]) => (
              <div key={label}>
                <b>{value}</b>
                {label}
              </div>
            ))}
          </div>
          {plan.collisions > 0 && (
            <p>Case-only matches · {plan.collisions}. Original case is preserved.</p>
          )}
          {plan.omitted > 0 && (
            <p role="alert">
              Limited analysis · {plan.omitted} files exceed the budget. An omission is not a
              confirmed deletion.
            </p>
          )}
          <Disclosure>
            <summary>Preview scope and limits</summary>
            <p>
              Up to {f.options.maxFileCount.toLocaleString("en-US")} files ·{" "}
              {mib(f.options.maxDecompressedBytes)} total · {mib(f.options.maxSingleFileBytes)} per
              text file. Binary content may be excluded after reading.
            </p>
            <p>
              Generated directories and dependency caches are ignored. Git internals are never
              analyzed. Pruned directories count once. Browser APIs may conceal links and special
              files. Choose a trusted root.
            </p>
            <div className="scope-list">
              {plan.skipped.slice(0, 40).map((row) => (
                <p key={row.path}>
                  {row.path} · {row.reason}
                </p>
              ))}
              {plan.skipped.length > 40 && <p>First 40 exclusions shown.</p>}
              {plan.files.slice(0, 10).map((row) => (
                <p key={row.path}>Read · {row.path}</p>
              ))}
            </div>
          </Disclosure>
        </>
      ) : (
        <p role="alert">{result.error}</p>
      )}
      <label className="folder-check">
        <Checkbox checked={hidden} onChange={(e) => include(e.target.checked)} />
        Include hidden files and sensitive configuration
      </label>
      <label>
        Exclude paths from analysis
        <TextArea
          rows={2}
          maxLength={4096}
          value={pattern}
          onChange={(e) => edit(e.target.value)}
          placeholder={"generated/\n*.log"}
        />
      </label>
      <small>
        One root-relative file, directory ending in / or *.suffix per line. These rules apply to
        refreshes in this session. Secret scanning has separate settings.
      </small>
      <Button
        disabled={!plan || (!plan.sources && !plan.metadata)}
        className="folder-action"
        onClick={() => {
          if (result.rules) f.submit(result.rules);
        }}
      >
        {updating ? "Apply and refresh" : "Analyze folder"}
      </Button>
    </>
  );
}
function History({
  f,
  select,
  compare,
}: {
  f: FolderFlow;
  select: (path: string) => void;
  compare: () => void;
}) {
  const last = f.last;
  const [limit, more] = useState(30);
  return (
    <>
      <span className="folder-label">
        Read only · {f.handle ? "Connected" : "Reselect to refresh"}
      </span>

      {f.handle && (
        <label className="folder-check">
          <Checkbox
            checked={f.following}
            onChange={(e) => (e.target.checked ? f.follow(true) : f.stop())}
          />
          Follow changes while open
        </label>
      )}
      <p>
        {f.handle
          ? "Visible tabs only. Hiding this page stops monitoring."
          : "Refresh requires a new selection. No folder permission is saved."}
      </p>
      <div className="folder-row">
        <Button onClick={() => void f.refresh()}>Refresh folder</Button>
        <Button onClick={f.scope}>Review scope</Button>
        {f.handle && <Button onClick={() => f.pick(true)}>Reconnect</Button>}
      </div>
      {last ? (
        <>
          <h3>
            Revision {last.generation} · {last.time} ms
          </h3>
          <p>
            Reused {last.stats.reused} parser results · Parsed {last.stats.parsed} · Rebuilt all
            links. {last.stats.reason || "Unchanged eligible files reused."}
          </p>
          <p>
            Links {last.beforeLinks} to {last.afterLinks} · Exclusions {last.oldExcluded} to{" "}
            {last.excluded}. Removed means absent from this scope. Filter and budget changes can
            affect this list.
          </p>
          {last.previous ? (
            <Button onClick={compare}>Compare with previous revision</Button>
          ) : (
            <p>Prior map beyond the session comparison budget. Only change details retained.</p>
          )}
          {last.diff.moves.length > 0 && (
            <>
              <h3>Possible moves · identical content</h3>
              {last.diff.moves.slice(0, limit).map(([a, b]) => (
                <p key={a}>
                  {a} to {b}
                </p>
              ))}
              <p>Notes and bookmarks have not been reassigned.</p>
            </>
          )}
          {(
            [
              ["Added", last.diff.added],
              ["Edited", last.diff.changed],
              ["Removed from scope", last.diff.removed],
              ["Ambiguous matches", last.diff.ambiguous],
            ] as const
          ).map(([label, paths]) => (
            <div key={label}>
              <h3>
                {label} ({paths.length})
              </h3>
              {paths.slice(0, limit).map((path) =>
                label === "Added" || label === "Edited" ? (
                  <Button
                    key={path}
                    onClick={() => {
                      f.close();
                      select(path);
                    }}
                  >
                    {path}
                  </Button>
                ) : (
                  <p key={path}>{path}</p>
                ),
              )}
            </div>
          ))}
          {Math.max(last.diff.moves.length, ...Object.values(last.diff).map((r) => r.length)) >
            limit && <Button onClick={() => more((n) => n + 30)}>Show more changes</Button>}
        </>
      ) : (
        <p>
          Refresh after editing in your editor to see additions, edits, removals and possible moves
          here.
        </p>
      )}
    </>
  );
}
type Props = { f: FolderFlow; select: (path: string) => void; compare: () => void };
export function FolderPanel(props: Props) {
  const { f } = props;
  const open = !!(f.details || f.preview || (f.busy && !f.following) || f.error);
  const { ref, dismiss } = useDialogFocus(open, f.close, undefined, f.close);
  return (
    <>
      <Input
        ref={(node) => {
          f.input.current = node;
          if (node) node.webkitdirectory = true;
        }}
        id="folder-files"
        type="file"
        hidden
        tabIndex={-1}
        aria-label="Select folder files"
        onChange={(e) => {
          f.selected(e.target.files);
          e.target.value = "";
        }}
      />
      {open &&
        createPortal(
          <div className="explore-shade">
            <Dialog
              ref={ref}
              className="folder-panel"
              aria-label={
                f.busy
                  ? "Folder progress"
                  : f.preview
                    ? "Folder scope"
                    : f.details
                      ? "Folder revisions"
                      : "Folder access"
              }
            >
              {!f.busy && !f.preview && (
                <header className="dialog-title">
                  <h2>{f.error ? "Folder unavailable" : "Review changes"}</h2>
                  <CloseButton data-initial-focus onClick={dismiss} />
                </header>
              )}
              {f.busy ? (
                <p role="status">{f.busy}</p>
              ) : f.error ? (
                <>
                  <p role="alert">{f.error}</p>
                  {f.connected && <p>Last valid map retained. Refresh or reconnect to verify.</p>}
                  <div className="folder-row">
                    {f.handle && <Button onClick={() => void f.refresh()}>Retry refresh</Button>}
                    <Button onClick={() => f.pick(f.connected)}>Choose folder again</Button>
                    {f.canList && (
                      <Button onClick={() => f.pick(f.connected, true)}>Select folder files</Button>
                    )}
                  </div>
                </>
              ) : f.preview ? (
                <Scope f={f} />
              ) : (
                <History {...props} />
              )}
              {(f.busy || f.preview) && (
                <Button data-initial-focus onClick={dismiss}>
                  {f.busy ? "Cancel" : "Cancel selection"}
                </Button>
              )}
            </Dialog>
          </div>,
          document.body,
        )}
    </>
  );
}
export function FolderBar({ f }: { f: FolderFlow }) {
  return (
    <section className="folder-bar" aria-label="Local folder">
      <Button onClick={() => void f.refresh()} disabled={!!f.busy}>
        <FontAwesomeIcon icon={faRotate} />
        {f.handle ? "Refresh folder" : "Reselect folder"}
      </Button>
      <Button onClick={() => f.show(true)}>
        <FontAwesomeIcon icon={faCodeBranch} />
        Changes
      </Button>
      {f.following ? (
        <Button onClick={f.stop}>Pause</Button>
      ) : f.handle ? (
        <Button onClick={() => f.follow(true)}>Follow changes while open</Button>
      ) : null}
      {f.busy && f.following && <Button onClick={f.stop}>Cancel</Button>}
      <small role="status">
        {f.busy || (f.stale ? "Stale · Refresh required" : f.status)} {f.monitoring}
      </small>
    </section>
  );
}
export function OpenFolder({ f, busy }: { f: FolderFlow; busy: boolean }) {
  return (
    <Button className="folder-action" disabled={busy} onClick={() => f.pick()}>
      <FontAwesomeIcon icon={faFolderOpen} />
      Open folder
    </Button>
  );
}
