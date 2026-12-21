import { ReturnNotice } from "./ReturnNotice";
import { Button } from "@/shared/ui/controls/Button";
import type { SavedView } from "@/core/persistence/views/schema";
import { LandingHeader } from "@/features/project-import/LandingHeader";
import { ImportProgress } from "@/features/project-import/ImportProgress";
import { ImportFailure } from "@/features/project-import/ImportFailure";
import { ArchivePicker } from "@/features/project-import/ArchivePicker";
import { GitHubImportForm } from "@/features/project-import/GitHubImportForm";
import { SavedProjects } from "@/features/workspaces/SavedProjects";
import { DemoPreview } from "@/features/demo/DemoPreview";
import { FormatGuide } from "@/features/project-import/FormatGuide";
import React, { useRef, useState } from "react";
import { type AnalysisProgressEvent, type SavedWorkspaceRecord } from "../../core/contracts/types";
import type { GitHubFetchFailureInfo } from "../../core/archive/githubFetcher";
import { useEntrance, type MotionPreference } from "../../shared/hooks/useMotion";

import { FirstUse, type GuideStep } from "../onboarding/FirstUse";
import { landingCommands } from "../commands/registry";
import { CommandPaletteModal } from "../navigation/CommandPaletteModal";
interface LandingScreenProps {
  resume?: () => void;
  cold: boolean;
  guide: GuideStep;
  changeGuide: (s: GuideStep) => void;
  palette: boolean;
  showPalette: (open: boolean) => void;
  shortcut: boolean;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  motionPref: MotionPreference;
  localOnlyMode: boolean;
  isAnalyzing: boolean;
  progress: AnalysisProgressEvent | null;
  errorMessage: string | null;
  githubFailure: GitHubFetchFailureInfo | null;
  savedWorkspaces: SavedWorkspaceRecord[];
  catalog: ReturnType<typeof import("@/features/workspaces/useCatalog").useCatalog>;
  onClearError: () => void;
  onCancelAnalysis: () => void;
  onUploadZipFile: (file: File) => void;
  onImportSnapshotFile: (file: File) => void;
  onImportGitHubUrl: (url: string) => void;
  onLoadDemo: (demoId: string) => void;
  onDownloadDemoZip: (demoId: string) => void;
  onOpenSavedWorkspace: (record: SavedWorkspaceRecord, view?: SavedView) => void;
  onDeleteSavedWorkspace: (id: string) => void;
  onOpenSettings: () => void;
}

const PREVIEW_EDGES = [
  {
    id: "p1",
    from: "src/App.tsx",
    to: "src/hooks/useCart.ts",
    line: 4,
    kind: "import",
    code: 'import { useCart } from "@/hooks/useCart";',
    method: "tsconfig-paths (@/* -> src/*)",
  },
  {
    id: "p2",
    from: "src/hooks/useCart.ts",
    to: "src/services/cartEngine.ts",
    line: 2,
    kind: "call-reference",
    code: "const totals = computeCartTotals(lines, promo);",
    method: "symbol-binding-trace (Inferred)",
  },
  {
    id: "p3",
    from: "src/services/cartEngine.ts",
    to: "src/services/discountRules.ts",
    line: 1,
    kind: "import (in cycle)",
    code: 'import { evaluatePromoDiscount } from "./discountRules";',
    method: "Tarjan SCC loop detected (3 modules)",
  },
];

export const LandingScreen: React.FC<LandingScreenProps> = ({
  theme,
  onToggleTheme,
  motionPref,
  localOnlyMode,
  isAnalyzing,
  progress,
  errorMessage,
  githubFailure,
  savedWorkspaces,
  catalog,
  onClearError,
  onCancelAnalysis,
  onUploadZipFile,
  onImportSnapshotFile,
  onImportGitHubUrl,
  onLoadDemo,
  onDownloadDemoZip,
  onOpenSavedWorkspace,
  onDeleteSavedWorkspace,
  onOpenSettings,
  guide,
  resume,
  cold,
  changeGuide,
  palette,
  showPalette,
  shortcut,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [repoUrl, setRepoUrl] = useState("");
  const [localFile, setLocalFile] = useState("");
  const [selectedPreviewEdgeId, setSelectedPreviewEdgeId] = useState("p1");

  const zipInputRef = useRef<HTMLInputElement | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useEntrance<HTMLDivElement>("landing", motionPref);

  const demo = () => onLoadDemo("pulse-commerce-web");
  const commands = landingCommands({
    theme: onToggleTheme,
    settings: onOpenSettings,
    zip: () => zipInputRef.current?.click(),
    snapshot: () => jsonInputRef.current?.click(),
    demo,
    github: localOnlyMode
      ? undefined
      : () => requestAnimationFrame(() => document.getElementById("github-repo-url")?.focus()),
    guide: () => {
      changeGuide(0);
      requestAnimationFrame(() => document.querySelector<HTMLElement>(".rg-guide h2")?.focus());
    },
    cancel: isAnalyzing ? onCancelAnalysis : undefined,
  });
  const activePreview =
    PREVIEW_EDGES.find((item) => item.id === selectedPreviewEdgeId) ?? PREVIEW_EDGES[0];

  const handleFileSelection = (file: File | undefined) => {
    if (!file) return;
    setLocalFile(file.name);
    const lower = file.name.toLowerCase();
    if (lower.endsWith(".json") || lower.endsWith(".repograph")) {
      onImportSnapshotFile(file);
    } else {
      onUploadZipFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    const dropped = e.dataTransfer.files?.[0];
    handleFileSelection(dropped);
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (localOnlyMode || !repoUrl.trim() || isAnalyzing) return;
    onImportGitHubUrl(repoUrl.trim());
  };

  return (
    <div
      ref={containerRef}
      className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]"
    >
      {/* Compact Technical Header */}
      <LandingHeader
        localOnlyMode={localOnlyMode}
        onOpenSettings={onOpenSettings}
        onToggleTheme={onToggleTheme}
        theme={theme}
      />

      <ReturnNotice resume={resume} cold={cold} />
      {/* Main Two-Column Technical Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Primary Ingestion & Saved Local Workspaces */}
        <section className="lg:col-span-7 space-y-6" aria-labelledby="hero-heading">
          <div className="space-y-2.5">
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent-primary)]">
              Client-Side Codebase Intelligence
            </p>
            <h1
              id="hero-heading"
              className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)] leading-tight"
            >
              Understand how your codebase is connected, without sending source code to a server.
            </h1>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-2xl">
              Upload a project ZIP archive or inspect a public GitHub repository. RepoGraph parses
              AST imports, re-exports, JSX components, hooks, path aliases, and circular loops
              locally inside your browser memory.
            </p>
          </div>

          <div className="ws-ui ws-actions">
            <Button
              aria-label="Open command palette"
              aria-keyshortcuts={shortcut ? "Control+k Meta+k" : undefined}
              onClick={() => showPalette(true)}
            >
              Commands {shortcut && <kbd>Ctrl / Cmd + K</kbd>}
            </Button>
          </div>
          <FirstUse step={guide} change={changeGuide} demo={demo} busy={isAnalyzing} />
          <CommandPaletteModal
            open={palette}
            onClose={() => showPalette(false)}
            commands={commands}
          />
          {localFile && (
            <p className="text-xs font-mono break-all text-[var(--text-secondary)]">
              Last local selection <bdi>{localFile}</bdi>
            </p>
          )}
          {/* Live Analysis Progress Banner */}
          {isAnalyzing && progress && (
            <ImportProgress progress={progress} onCancelAnalysis={onCancelAnalysis} />
          )}

          {/* Error or GitHub Fallback Explanation Panel */}
          {(errorMessage || githubFailure) && (
            <ImportFailure
              githubFailure={localOnlyMode ? null : githubFailure}
              errorMessage={errorMessage}
              onClearError={onClearError}
              zipInputRef={zipInputRef}
            />
          )}

          {/* Primary Drag-and-Drop ZIP Target */}
          <ArchivePicker
            zipInputRef={zipInputRef}
            setIsDragOver={setIsDragOver}
            handleDrop={handleDrop}
            isDragOver={isDragOver}
            handleFileSelection={handleFileSelection}
            jsonInputRef={jsonInputRef}
            isAnalyzing={isAnalyzing}
          />

          {/* Secondary Action: Public GitHub Repository URL */}
          <GitHubImportForm
            handleUrlSubmit={handleUrlSubmit}
            repoUrl={repoUrl}
            setRepoUrl={setRepoUrl}
            isAnalyzing={isAnalyzing}
            localOnlyMode={localOnlyMode}
          />

          {/* Saved Local Workspaces (IndexedDB) */}
          <SavedProjects
            books={catalog.books}
            status={catalog.status}
            reload={catalog.refresh}
            savedWorkspaces={savedWorkspaces}
            onOpenSavedWorkspace={onOpenSavedWorkspace}
            onDeleteSavedWorkspace={onDeleteSavedWorkspace}
          />
        </section>

        {/* Right Column: Interactive Sample Preview, Demo Projects & Coverage Matrix */}
        <aside className="lg:col-span-5 space-y-6">
          {/* Interactive Evidence Preview */}
          <DemoPreview
            PREVIEW_EDGES={PREVIEW_EDGES}
            activePreview={activePreview}
            setSelectedPreviewEdgeId={setSelectedPreviewEdgeId}
            isAnalyzing={isAnalyzing}
            onLoadDemo={onLoadDemo}
            onDownloadDemoZip={onDownloadDemoZip}
          />

          {/* Supported Formats & Honest Limitations Summary */}
          <FormatGuide />
        </aside>
      </main>
    </div>
  );
};
