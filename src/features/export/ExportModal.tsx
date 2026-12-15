import { useDialogFocus } from "@/shared/hooks/useDialogFocus";
import { describeFailure } from "@/core/diagnostics/operationError";
import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faCopy,
  faDownload,
  faFileAlt,
  faFileCode,
  faFileCsv,
  faImage,
  faTimes,
} from "@fortawesome/free-solid-svg-icons";
import type {
  FileNode,
  LayoutMode,
  ProjectGraph,
  RelationshipEdge,
} from "../../core/contracts/types";
import {
  generateArchitectureMarkdownReport,
  generateEdgesCsv,
  generateMermaidFlowchart,
  generateStandaloneSvg,
  serializeProjectSnapshot,
  triggerBrowserDownload,
} from "../../core/export/exporters";

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  graph: ProjectGraph;
  visibleNodes: FileNode[];
  visibleEdges: RelationshipEdge[];
  layoutMode: LayoutMode;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  onClose,
  graph,
  visibleNodes,
  visibleEdges,
  layoutMode,
}) => {
  const dialogRef = useDialogFocus(open, onClose);
  const [includeSourceInJson, setIncludeSourceInJson] = useState(false);
  const [copiedMermaid, setCopiedMermaid] = useState(false);

  const [error, setError] = useState("");
  async function attempt(operation: () => void | Promise<void>) {
    setError("");
    try {
      await operation();
    } catch (err) {
      setError(describeFailure(err));
    }
  }
  if (!open) return null;

  const safeSlug = graph.name.replace(/[^A-Za-z0-9_-]+/g, "-").toLowerCase() || "project";

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Export graph artifacts"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-[var(--border-default)] bg-[var(--bg-raised)] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Export Graph & Architecture Reports
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 cursor-pointer"
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        <div className="p-5 space-y-3 text-xs">
          {error && <p role="alert">{error}</p>}
          {/* JSON Snapshot */}
          <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-raised)]/55 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <FontAwesomeIcon icon={faFileCode} className="text-[var(--accent-primary)]" />
                Versioned Snapshot (.repograph.json)
              </div>
              <button
                type="button"
                onClick={() =>
                  attempt(() => {
                    const content = serializeProjectSnapshot(graph, includeSourceInJson);
                    triggerBrowserDownload(
                      `${safeSlug}.repograph.json`,
                      content,
                      "application/json",
                    );
                  })
                }
                className="px-3 py-1.5 rounded bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--on-accent)] font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <FontAwesomeIcon icon={faDownload} />
                Download JSON
              </button>
            </div>
            <label className="flex items-center gap-2 text-[11px] text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={includeSourceInJson}
                onChange={(e) => setIncludeSourceInJson(e.target.checked)}
              />
              <span>
                Embed source file text in snapshot (off by default to protect source privacy)
              </span>
            </label>
          </div>

          {/* Standalone SVG Vector Diagram */}
          <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-raised)]/55 p-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <FontAwesomeIcon icon={faImage} className="text-[var(--accent-secondary)]" />
                Scalable Vector Diagram (.svg)
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                Exports currently visible {visibleNodes.length} files and {visibleEdges.length}{" "}
                edges in {layoutMode} layout.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                attempt(() => {
                  const svg = generateStandaloneSvg(
                    graph.name,
                    visibleNodes,
                    visibleEdges,
                    layoutMode,
                  );
                  triggerBrowserDownload(`${safeSlug}-${layoutMode}.svg`, svg, "image/svg+xml");
                })
              }
              className="px-3 py-1.5 rounded bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] border border-[var(--border-strong)] text-[var(--text-primary)] font-medium shrink-0 cursor-pointer"
            >
              Export SVG
            </button>
          </div>

          {/* Mermaid Diagram */}
          <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-raised)]/55 p-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <FontAwesomeIcon icon={faFileAlt} className="text-[var(--status-success)]" />
                Mermaid Markdown Flowchart (.mmd)
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                Ready to paste directly into GitHub READMEs, pull requests, or ADRs.
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  attempt(async () => {
                    const mmd = generateMermaidFlowchart(visibleNodes, visibleEdges);
                    if (!navigator.clipboard)
                      throw new Error("Clipboard unavailable. Download the Mermaid file instead.");
                    await navigator.clipboard.writeText(mmd);
                    setCopiedMermaid(true);
                    setTimeout(() => setCopiedMermaid(false), 1800);
                  })
                }
                className="px-2.5 py-1.5 rounded bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] flex items-center gap-1 cursor-pointer"
              >
                <FontAwesomeIcon icon={copiedMermaid ? faCheck : faCopy} />
                <span>{copiedMermaid ? "Copied" : "Copy"}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  attempt(() => {
                    const mmd = generateMermaidFlowchart(visibleNodes, visibleEdges);
                    triggerBrowserDownload(`${safeSlug}.mmd`, mmd, "text/plain");
                  })
                }
                className="px-2.5 py-1.5 rounded bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] border border-[var(--border-strong)] text-[var(--text-primary)] cursor-pointer"
              >
                .mmd
              </button>
            </div>
          </div>

          {/* CSV + Markdown Architecture Report */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() =>
                attempt(() => {
                  const csv = generateEdgesCsv(visibleEdges);
                  triggerBrowserDownload(`${safeSlug}-edges.csv`, csv, "text/csv");
                })
              }
              className="p-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-raised)]/55 hover:bg-[var(--bg-hover)] text-left space-y-1 cursor-pointer"
            >
              <div className="font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <FontAwesomeIcon icon={faFileCsv} className="text-[var(--accent-primary)]" />
                Edge Inventory (.csv)
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                Spreadsheet-safe edge list with confidence & line numbers.
              </p>
            </button>

            <button
              type="button"
              onClick={() =>
                attempt(() => {
                  const md = generateArchitectureMarkdownReport(graph);
                  triggerBrowserDownload(`${safeSlug}-architecture.md`, md, "text/markdown");
                })
              }
              className="p-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-raised)]/55 hover:bg-[var(--bg-hover)] text-left space-y-1 cursor-pointer"
            >
              <div className="font-semibold text-[var(--text-primary)] flex items-center gap-2">
                <FontAwesomeIcon icon={faFileAlt} className="text-[var(--accent-secondary)]" />
                Architecture Doc (.md)
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                Summary of hubs, circular loops, metrics & static limits.
              </p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. SETTINGS, LIMITS, PRIVACY TRANSPARENCY & LOCAL CACHE MODAL
 * ========================================================================== */
