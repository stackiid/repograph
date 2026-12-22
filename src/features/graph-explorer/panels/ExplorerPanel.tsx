import { Checkbox } from "@/shared/ui/controls/Checkbox";
import { ScrollArea } from "@/shared/ui/layout/ScrollArea";
import { SearchField } from "@/shared/ui/controls/SearchField";
import { IconButton } from "@/shared/ui/controls/IconButton";
import { Notification } from "@/shared/ui/feedback/Notification";
import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { Button } from "@/shared/ui/controls/Button";
import { compileSearch } from "@/core/graph/search";
import { evidenceStates } from "@/core/analysis/evidence";
import type { FolderRecord } from "@/core/contracts/types";
import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronDown,
  faChevronRight,
  faCompressAlt,
  faExpandAlt,
  faFolder,
  faFolderOpen,
  faSearch,
  faSyncAlt,
  faTimes,
} from "@fortawesome/free-solid-svg-icons";
import type { GraphFilterState, ProjectGraph, RelationshipKind } from "@/core/contracts/types";
import {
  ALL_RELATIONSHIP_KINDS,
  CATEGORY_VISUAL_META,
  RELATIONSHIP_VISUAL_META,
} from "@/shared/ui/IconMeta";

interface ExplorerPanelProps {
  filter: GraphFilterState;
  onUpdateFilter: (updater: (prev: GraphFilterState) => GraphFilterState) => void;
  graph: ProjectGraph;
  onResetFilters: () => void;
  extensionsSummary: [string, number][];
  toggleExtension: (ext: string) => void;
  toggleRelationshipKind: (kind: RelationshipKind) => void;
  kindCounts: Record<RelationshipKind, number>;
  filesByDirectory: FolderRecord[];
  expandedDirs: Record<string, boolean>;
  setExpandedDirs: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  toggleFoldDirectoryInGraph: (dir: string) => void;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
  excludedByReason: [string, number][];
}

export function ExplorerPanel({
  filter,
  onUpdateFilter,
  graph,
  onResetFilters,
  extensionsSummary,
  toggleExtension,
  toggleRelationshipKind,
  kindCounts,
  filesByDirectory,
  expandedDirs,
  setExpandedDirs,
  toggleFoldDirectoryInGraph,
  selectedNodeId,
  onSelectNode,
  excludedByReason,
}: ExplorerPanelProps) {
  const error = React.useMemo(
    () => compileSearch(graph, filter.searchQuery).error,
    [graph, filter.searchQuery],
  );
  const [limit, setLimit] = React.useState(150);
  const page = React.useMemo(() => {
    let count = 0;
    return filesByDirectory.slice(0, limit).flatMap((d) => {
      if (count >= limit) return [];
      const files = d.files.slice(0, limit - count);
      count += files.length;
      return [{ ...d, files, total: d.files.length }];
    });
  }, [filesByDirectory, limit]);
  return (
    <ScrollArea className="flex-1 overflow-y-auto divide-y divide-[var(--border-subtle)]">
      {/* Search + Quick Toggles */}
      <div className="p-3 space-y-2.5">
        <div className="relative">
          <FontAwesomeIcon
            icon={faSearch}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] text-[var(--text-muted)]"
          />
          <SearchField
            type="search"
            maxLength={256}
            aria-label="Filter graph by path, symbol, route or evidence state"
            value={filter.searchQuery}
            onChange={(e) => onUpdateFilter((prev) => ({ ...prev, searchQuery: e.target.value }))}
            placeholder="Path, symbol or route..."
            className="w-full pl-8 pr-7 py-1.5 rounded-md text-xs font-mono bg-[var(--bg-canvas)] border border-[var(--border-default)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
          {filter.searchQuery && (
            <IconButton
              type="button"
              aria-label="Clear search query"
              onClick={() => onUpdateFilter((prev) => ({ ...prev, searchQuery: "" }))}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <FontAwesomeIcon icon={faTimes} className="text-xs" />
            </IconButton>
          )}
        </div>

        {error ? (
          <Notification as="p" role="alert" className="text-xs">
            {error}
          </Notification>
        ) : (
          !filesByDirectory.length && (
            <Notification as="p" role="status" className="text-xs">
              No matching files. Clear the query to try again.
            </Notification>
          )
        )}
        <Disclosure className="text-xs text-[var(--text-secondary)]">
          <summary className="cursor-pointer">Search help</summary>
          <p className="my-1">Combine up to 12 conditions with spaces. Quote phrases. Example</p>
          <code>lang:typescript name:api in:&gt;=1</code>
          <p>
            Use path, name, lang, symbol, route, edge or state. Compare in, out, lines, bytes,
            depth, centrality, instability or decisions with &lt;, &gt;, =, &lt;= or &gt;=. Edge
            matches either endpoint.
          </p>
          <p>Tree results use the query. The canvas also applies the toggles below.</p>
        </Disclosure>
        <Disclosure className="text-xs text-[var(--text-secondary)]">
          <summary className="cursor-pointer">Filter by evidence</summary>
          {Object.entries(evidenceStates).map(([state, explanation]) => (
            <p key={state} className="mt-2">
              <Button
                type="button"
                className="underline font-mono"
                onClick={() =>
                  onUpdateFilter((prev) => ({ ...prev, searchQuery: "state:" + state }))
                }
              >
                state:{state}
              </Button>{" "}
              {explanation}
            </p>
          ))}
        </Disclosure>
        <div className="flex flex-wrap gap-1.5">
          <Button
            type="button"
            aria-pressed={filter.onlyCycles}
            onClick={() =>
              onUpdateFilter((p) => ({
                ...p,
                onlyCycles: !p.onlyCycles,
                onlyOrphans: false,
              }))
            }
            className={`px-2 py-0.5 rounded text-[10px] font-mono border cursor-pointer ${
              filter.onlyCycles
                ? "bg-[var(--status-warning-soft)] text-[var(--status-warning)] border-[var(--status-warning)]/50"
                : "bg-[var(--bg-raised)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
            }`}
          >
            Cycles ({graph.summary.cycleCount})
          </Button>

          <Button
            type="button"
            aria-pressed={filter.onlyOrphans}
            onClick={() =>
              onUpdateFilter((p) => ({
                ...p,
                onlyOrphans: !p.onlyOrphans,
                onlyCycles: false,
              }))
            }
            className={`px-2 py-0.5 rounded text-[10px] font-mono border cursor-pointer ${
              filter.onlyOrphans
                ? "bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)] border-[var(--accent-secondary)]/50"
                : "bg-[var(--bg-raised)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
            }`}
          >
            Orphans ({graph.summary.orphanCandidateCount})
          </Button>

          <Button
            type="button"
            aria-pressed={filter.hideIsolated}
            onClick={() => onUpdateFilter((p) => ({ ...p, hideIsolated: !p.hideIsolated }))}
            className={`px-2 py-0.5 rounded text-[10px] font-mono border cursor-pointer ${
              filter.hideIsolated
                ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] border-[var(--accent-primary)]/50"
                : "bg-[var(--bg-raised)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
            }`}
          >
            Hide Isolated
          </Button>

          {(filter.searchQuery ||
            filter.onlyCycles ||
            filter.onlyOrphans ||
            filter.hideIsolated ||
            filter.focusNodeId ||
            filter.selectedExtensions.length > 0 ||
            filter.selectedDirectories.length > 0 ||
            filter.enabledRelationshipKinds.length !== ALL_RELATIONSHIP_KINDS.length ||
            filter.collapsedDirectories.length > 0) && (
            <Button
              type="button"
              onClick={onResetFilters}
              className="px-2 py-0.5 rounded text-[10px] font-mono text-[var(--accent-primary)] hover:underline cursor-pointer"
            >
              Reset all
            </Button>
          )}
        </div>
      </div>

      <Disclosure className="explorer-filters">
        <summary>
          File types and connections
          {(filter.selectedExtensions.length > 0 ||
            filter.enabledRelationshipKinds.length !== ALL_RELATIONSHIP_KINDS.length) &&
            " (filtered)"}
        </summary>
        {/* Extension Chips */}
        <div className="p-3 space-y-1.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Extensions
          </div>
          <div className="flex flex-wrap gap-1">
            {extensionsSummary.map(([ext, count]) => {
              const selected = filter.selectedExtensions.includes(ext);
              return (
                <Button
                  key={ext}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleExtension(ext)}
                  className={`px-2 py-0.5 rounded font-mono text-[10px] border cursor-pointer ${
                    selected
                      ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] border-[var(--accent-primary)]"
                      : "bg-[var(--bg-raised)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                  }`}
                >
                  {ext} <span>{count}</span>
                </Button>
              );
            })}
          </div>
        </div>

        {/* Relationship Visibility Checkboxes */}
        <div className="p-3 space-y-1.5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Relationship Types
          </div>
          <div className="grid grid-cols-1 gap-1">
            {ALL_RELATIONSHIP_KINDS.map((kind) => {
              const meta = RELATIONSHIP_VISUAL_META[kind];
              const enabled = filter.enabledRelationshipKinds.includes(kind);
              return (
                <label
                  key={kind}
                  className="flex items-center justify-between gap-2 px-2 py-1 rounded hover:bg-[var(--bg-hover)] text-left text-xs cursor-pointer"
                >
                  <Checkbox
                    aria-label={meta.label}
                    checked={enabled}
                    onChange={() => toggleRelationshipKind(kind)}
                  />
                  <span
                    className={
                      enabled
                        ? "flex-1 text-[var(--text-primary)]"
                        : "flex-1 text-[var(--text-muted)]"
                    }
                  >
                    {meta.label}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">
                    {kindCounts[kind]}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      </Disclosure>
      {/* Hierarchical Directory Tree */}
      <div className="explorer-tree p-3 space-y-2">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          <span>Repository Tree ({graph.nodes.length})</span>
          <span>Fold</span>
        </div>

        <div className="space-y-1">
          {filesByDirectory.reduce((s, d) => s + d.files.length, 0) > limit && (
            <Button className="underline text-xs" onClick={() => setLimit(limit + 150)}>
              Show 150 more files
            </Button>
          )}
          {page.map(({ directory: dir, files, total }) => {
            const isOpen = expandedDirs[dir] ?? true;
            const isFoldedInGraph =
              filter.groupBy === "folder" && filter.collapsedDirectories.includes(dir);

            return (
              <div key={dir} className="space-y-0.5">
                <div className="flex items-center justify-between gap-1 group rounded hover:bg-[var(--bg-hover)] pr-1">
                  <Button
                    type="button"
                    onClick={() => setExpandedDirs((prev) => ({ ...prev, [dir]: !isOpen }))}
                    className="flex-1 flex items-center gap-1.5 py-1 px-1.5 text-left min-w-0 cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={isOpen ? faChevronDown : faChevronRight}
                      className="text-[9px] text-[var(--text-muted)] w-2.5 shrink-0"
                    />
                    <FontAwesomeIcon
                      icon={isOpen ? faFolderOpen : faFolder}
                      className="text-[11px] text-[var(--accent-primary)]/85 shrink-0"
                    />
                    <span className="font-mono text-[11px] font-medium text-[var(--text-secondary)] truncate">
                      {dir === "." ? "(root)" : dir}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--text-muted)] shrink-0">
                      ({total})
                    </span>
                  </Button>

                  {dir !== "." && (
                    <IconButton
                      type="button"
                      onClick={() => toggleFoldDirectoryInGraph(dir)}
                      title={
                        isFoldedInGraph
                          ? `Expand '${dir}' nodes back into individual files in graph`
                          : `Collapse '${dir}' files into a single folder node in graph`
                      }
                      aria-label={`Toggle graph cluster folding for ${dir}`}
                      className={`p-1 rounded text-[10px] cursor-pointer ${
                        isFoldedInGraph
                          ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]"
                          : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <FontAwesomeIcon icon={isFoldedInGraph ? faExpandAlt : faCompressAlt} />
                    </IconButton>
                  )}
                </div>

                {isOpen && (
                  <div className="pl-4 space-y-0.5">
                    {files.map((f) => {
                      const cat = CATEGORY_VISUAL_META[f.category];
                      const selected = f.id === selectedNodeId;
                      return (
                        <Button
                          key={f.id}
                          aria-current={selected ? "true" : undefined}
                          type="button"
                          onClick={() => onSelectNode(f.id)}
                          className={`w-full flex items-center justify-between gap-2 px-2 py-1 rounded text-left transition-colors cursor-pointer ${
                            selected
                              ? "bg-[var(--accent-primary-soft)] text-[var(--accent-primary)] font-medium"
                              : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                          }`}
                        >
                          <span className="flex items-center gap-1.5 min-w-0">
                            <FontAwesomeIcon
                              icon={cat.icon}
                              style={{ color: cat.accentColorVar }}
                              className="text-[10px] shrink-0"
                            />
                            <span className="font-mono text-[11px] truncate">{f.name}</span>
                          </span>
                          {f.metrics.inCycle && (
                            <FontAwesomeIcon
                              icon={faSyncAlt}
                              className="text-[9px] text-[var(--status-warning)] shrink-0"
                              data-hint="In circular dependency"
                              aria-label="In circular dependency"
                            />
                          )}
                        </Button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Excluded Entries Summary */}
      {excludedByReason.length > 0 && (
        <div className="p-3 space-y-1.5 text-xs">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Excluded Archive Entries ({graph.excludedEntries.length})
          </div>
          {excludedByReason.map(([reason, count]) => (
            <div
              key={reason}
              className="flex items-center justify-between font-mono text-[11px] text-[var(--text-secondary)]"
            >
              <span>{reason}</span>
              <span className="text-[var(--text-muted)]">{count}</span>
            </div>
          ))}
        </div>
      )}
    </ScrollArea>
  );
}
