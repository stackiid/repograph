import { Dialog } from "@/shared/ui/overlays/Dialog";
import { Button } from "@/shared/ui/controls/Button";
import { Notification } from "@/shared/ui/feedback/Notification";
import { maskText } from "@/core/security/secretScanner";
import { LineSymbols } from "./LineSymbols";
import type { ProjectGraph } from "@/core/contracts/types";
import { useMemo } from "react";
import { useDialogFocus } from "@/shared/hooks/useDialogFocus";
import type { FileNode } from "@/core/contracts/types";
import { sourceProblem, indexDocument } from "@/core/source/document";
import { SourceLines } from "./SourceLines";
import { SourceOutline } from "./SourceOutline";
import "./source.css";
interface Props {
  graph: ProjectGraph;
  open: (id: string, line: number) => void;
  file: FileNode | null;
  sourceText: string | undefined;
  highlightedLine: number | null;
  onClose: () => void;
  onJumpToLine: (line: number) => void;
}
export function SourceViewerModal({
  graph,
  open,
  file,
  sourceText,
  highlightedLine,
  onClose,
  onJumpToLine,
}: Props) {
  const ref = useDialogFocus(!!file, onClose);
  const error = useMemo(() => (file ? sourceProblem(file, sourceText) : ""), [file, sourceText]);
  const doc = useMemo(
    () => (typeof sourceText === "string" && !error ? indexDocument(maskText(sourceText)) : null),
    [sourceText, error],
  );
  if (!file) return null;
  const requested = highlightedLine ?? 1;
  const valid = doc && requested >= 1 && requested <= doc.count && Number.isInteger(requested);
  return (
    <div className="source-shade" onClick={onClose}>
      <Dialog
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={"Read-only source preview for " + file.path}
        className="source-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="source-controls">
          <strong>{file.path}</strong>
          <span>{file.language} · Read only · Pattern matches masked</span>
          <Button data-initial-focus aria-label="Close source preview" onClick={onClose}>
            Close
          </Button>
        </div>
        {error ? (
          <Notification as="p" role="alert">
            {error}
          </Notification>
        ) : (
          doc && (
            <>
              {!valid && (
                <Notification as="p" role="alert">
                  The requested location is outside the available text. Showing the start of this
                  file.
                </Notification>
              )}
              {sourceText === "" && <p>Empty source file.</p>}
              <SourceOutline key={file.id} file={file} jump={onJumpToLine} count={doc.count} />
              <LineSymbols graph={graph} file={file} line={valid ? requested : 1} open={open} />
              <SourceLines
                key={"source" + file.id}
                doc={doc}
                file={file}
                line={valid ? requested : 1}
                jump={onJumpToLine}
              />
            </>
          )
        )}
      </Dialog>
    </div>
  );
}
