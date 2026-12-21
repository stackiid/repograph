import { Button } from "@/shared/ui/controls/Button";
import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload, faPlay } from "@fortawesome/free-solid-svg-icons";
import { DEMO_REPOSITORIES } from "@/core/demo/sampleProjects";

interface DemoPreviewProps {
  PREVIEW_EDGES: {
    id: string;
    from: string;
    to: string;
    line: number;
    kind: string;
    code: string;
    method: string;
  }[];
  activePreview: {
    id: string;
    from: string;
    to: string;
    line: number;
    kind: string;
    code: string;
    method: string;
  };
  setSelectedPreviewEdgeId: React.Dispatch<React.SetStateAction<string>>;
  isAnalyzing: boolean;
  onLoadDemo: (demoId: string) => void;
  onDownloadDemoZip: (demoId: string) => void;
}

export function DemoPreview({
  PREVIEW_EDGES,
  activePreview,
  setSelectedPreviewEdgeId,
  isAnalyzing,
  onLoadDemo,
  onDownloadDemoZip,
}: DemoPreviewProps) {
  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
          Interactive Evidence Preview
        </span>
        <span className="text-[11px] font-mono text-[var(--text-muted)]">
          Click an edge to inspect
        </span>
      </div>

      <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-3.5 space-y-2">
        {PREVIEW_EDGES.map((pe) => {
          const selected = pe.id === activePreview.id;
          return (
            <Button
              key={pe.id}
              type="button"
              onClick={() => setSelectedPreviewEdgeId(pe.id)}
              className={`w-full text-left px-3 py-2 rounded-md border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                selected
                  ? "bg-[var(--accent-primary-soft)] border-[var(--accent-primary)] text-[var(--text-primary)]"
                  : "bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
              }`}
            >
              <span className="font-mono text-[11px] truncate">
                {pe.from.split("/").pop()}{" "}
                <span className="text-[var(--accent-primary)]">-&gt;</span> {pe.to.split("/").pop()}
              </span>
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-raised)] text-[var(--text-secondary)] shrink-0">
                L{pe.line}
              </span>
            </Button>
          );
        })}

        <div className="mt-2 pt-2.5 border-t border-[var(--border-subtle)] px-1 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
            <span>
              {activePreview.from}:{activePreview.line}
            </span>
            <span className="text-[var(--accent-secondary)]">{activePreview.kind}</span>
          </div>
          <pre
            tabIndex={0}
            role="region"
            aria-label="Sample code"
            className="font-mono text-[11px] text-[var(--text-primary)] bg-[var(--bg-surface)] px-2.5 py-1.5 rounded border border-[var(--border-subtle)] overflow-x-auto"
          >
            {activePreview.code}
          </pre>
          <p className="text-[11px] text-[var(--text-muted)]">Evidence: {activePreview.method}</p>
        </div>
      </div>

      {/* Built-in Demo Projects */}
      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-[var(--text-primary)]">
            Try a built-in sample project
          </h3>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--status-warning-soft)] text-[var(--status-warning)] border border-[var(--status-warning)]/30">
            DEMO DATA
          </span>
        </div>

        <div className="space-y-2.5">
          {DEMO_REPOSITORIES.map((demo) => (
            <div
              key={demo.id}
              className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-raised)]/55 p-3.5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                  {demo.name}
                </span>
                <span className="font-mono text-[10px] text-[var(--accent-secondary)]">
                  {demo.stackLabel}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{demo.tagline}</p>
              <div className="flex flex-wrap gap-1.5">
                {demo.highlights.map((h) => (
                  <span
                    key={h}
                    className="font-mono text-[10px] px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-muted)]"
                  >
                    {h}
                  </span>
                ))}
              </div>
              <div className="pt-1 flex items-center gap-2">
                <Button
                  variant="primary"
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => onLoadDemo(demo.id)}
                  className="flex-1 px-3 py-1.5 rounded-md text-xs font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--on-accent)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FontAwesomeIcon icon={faPlay} className="text-[10px]" />
                  Load Demo Graph
                </Button>
                <Button
                  type="button"
                  onClick={() => onDownloadDemoZip(demo.id)}
                  title="Download this sample project as a real .zip file to test file upload"
                  className="px-2.5 py-1.5 rounded-md text-xs font-mono bg-[var(--bg-surface)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <FontAwesomeIcon icon={faDownload} className="text-[10px]" />
                  .ZIP
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
