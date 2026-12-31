import { ViewStrip } from "@/shared/ui/navigation/ViewStrip";
import { CloseButton } from "@/shared/ui/controls/CloseButton";
import { Neighborhood } from "./Neighborhood";
import { EvidencePanel } from "../trust/EvidencePanel";
import { Dialog } from "@/shared/ui/overlays/Dialog";
import { Button } from "@/shared/ui/controls/Button";
import type { FileNode } from "@/core/contracts/types";
import { useDialogFocus } from "@/shared/hooks/useDialogFocus";
import { GroupsPanel } from "../graph-explorer/GroupsPanel";
import { GraphLegend } from "../graph-explorer/GraphLegend";
import { AppearancePanel, type AppearanceProps } from "../settings/AppearancePanel";
import { NavigationPanel } from "./NavigationPanel";
import { sections, type Explorer } from "./useExplorer";
export function ExploreDialog({
  explorer: x,
  source,
  files,
  ...options
}: AppearanceProps & {
  explorer: Explorer;
  files: FileNode[];
  source: (file: string, line: number) => void;
}) {
  const close = () => x.show(null);
  const { ref, dismiss } = useDialogFocus(Boolean(x.panel), close);
  if (!x.panel) return null;
  const details = !!(x.detail.edges || x.detail.group);
  return (
    <div className="explore-shade" onClick={dismiss}>
      <Dialog
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="Explore graph"
        className="explore-dialog graph-tools"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="explore-row">
          <ViewStrip label="Graph views" active={x.panel}>
            {sections.map((section) => (
              <Button
                key={section}
                data-initial-focus={!details && x.panel === section ? true : undefined}
                aria-pressed={section === x.panel}
                onClick={() => x.show(section)}
              >
                {section}
              </Button>
            ))}
          </ViewStrip>
          <CloseButton onClick={dismiss} />
        </div>
        <section
          data-initial-focus={details ? true : undefined}
          tabIndex={0}
          key={x.panel + (x.detail.group?.id ?? "")}
          aria-label={x.panel}
        >
          {x.panel === "Navigation" && <NavigationPanel {...x} />}
          {x.panel === "Neighborhood" && x.graph && <Neighborhood x={x} />}
          {x.panel === "Groups" && <GroupsPanel files={files} explorer={x} />}
          {x.panel === "Evidence" && x.graph && (
            <EvidencePanel
              graph={x.graph}
              explorer={x}
              open={(id, line) => {
                close();
                source(id, line);
              }}
            />
          )}
          {x.panel === "Legend" && <GraphLegend />}
          {x.panel === "Appearance" && <AppearancePanel {...options} />}
          {x.panel === "Shortcuts" && (
            <>
              <div className="touch-help">
                <h3>Touch navigation</h3>
                <p>Drag the map to pan. Pinch to zoom, or use the plus and minus buttons.</p>
                <p>Tap a file or connection to highlight it, then tap Inspect for details.</p>
                <p>
                  Use Table to find connections, or open Search to find code. Settings is in the
                  bottom bar.
                </p>
              </div>
              <div className="keyboard-help">
                <h3>Keyboard navigation</h3>
                <p>
                  <kbd>Ctrl + K</kbd> or <kbd>Cmd + K</kbd> opens commands outside editors and
                  dialogs when enabled. Use the Jump button if the shortcut is reserved. You can
                  disable the binding in Settings. Type / in the palette for shortcuts such as
                  /export and /search.
                </p>
                <p>
                  Type a file, symbol or command. Use Up and Down to move through matches, Enter to
                  choose, and Escape to close.
                </p>
                <p>
                  Tab and Shift + Tab move between controls. Enter or Space selects a focused node,
                  link or table row. Use Table View to reach all matching files and relationships,
                  including those outside the viewport.
                </p>
              </div>
              <p>
                Back and Next follow recent visits. Click a breadcrumb to filter by folder, or the
                filename to fit the selection.
              </p>
            </>
          )}
        </section>
      </Dialog>
    </div>
  );
}
