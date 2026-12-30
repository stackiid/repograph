import { createPortal } from "react-dom";
import { useMemo } from "react";
import { Dialog } from "@/shared/ui/overlays/Dialog";
import { Button } from "@/shared/ui/controls/Button";
import { useDialogFocus } from "@/shared/hooks/useDialogFocus";
import { snapshotPayload } from "@/core/export/snapshot";
import type { ProjectGraph, SavedWorkspaceRecord } from "@/core/contracts/types";

export function SaveChoice({
  graph,
  previous,
  choose,
  close,
}: {
  graph: ProjectGraph;
  previous?: SavedWorkspaceRecord;
  choose: (source: boolean) => void;
  close: () => void;
}) {
  const { ref, dismiss } = useDialogFocus(true, close, undefined, undefined, "#root");
  const amount = useMemo(() => {
    const size = (value: ProjectGraph) => new Blob([JSON.stringify(value)]).size;
    return {
      map: size(snapshotPayload(graph)),
      source: size(graph),
      files: Object.keys(graph.sourceContents).length,
    };
  }, [graph]);
  const format = (bytes: number) => Math.ceil(bytes / 1024).toLocaleString() + " KiB";
  return createPortal(
    <div className="explore-shade" style={{ zIndex: 1000 }} onClick={dismiss}>
      <Dialog
        ref={ref}
        aria-label="Save this workspace"
        className="explore-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <section className="rg-trace">
          <h2 className="text-lg font-semibold">Save this workspace</h2>
          <p>
            Stores a copy in IndexedDB for this browser profile and origin. Other people using this
            profile may read it. Sizes are approximate.
          </p>
          {previous && (
            <p role="status">
              A local copy exists{" "}
              {previous.includesSourceText
                ? "with source. Saving only the map will remove that saved text."
                : "without source."}{" "}
              Confirm before replacing it. Views and decisions stay linked.
            </p>
          )}
          <p>
            Map only retains paths, identifiers, evidence and rules. It omits source bodies and code
            snippets.
          </p>
          <Button data-initial-focus variant="primary" onClick={() => choose(false)}>
            Save map only
          </Button>
          <small>Recommended · about {format(amount.map)}</small>
          <p>
            {amount.files
              ? `Original text available for ${amount.files} of ${graph.nodes.length} files. These files can contain secrets, even when the preview masks them.`
              : "No source available. Reimport a ZIP to include text."}
          </p>
          <Button disabled={!amount.files} onClick={() => choose(true)}>
            Save map with source
          </Button>
          {amount.files > 0 && <small>About {format(amount.source)} with source</small>}
          <Button onClick={close}>Cancel</Button>
        </section>
      </Dialog>
    </div>,
    document.body,
  );
}
