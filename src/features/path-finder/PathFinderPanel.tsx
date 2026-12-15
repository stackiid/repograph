import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faExchangeAlt } from "@fortawesome/free-solid-svg-icons";
import { ALL_RELATIONSHIP_KINDS, RELATIONSHIP_VISUAL_META } from "@/shared/ui/IconMeta";
import type { ProjectGraph, RelationshipKind } from "@/core/contracts/types";
import type { PathDirectionMode, ShortestPathResult } from "@/core/graph/pathFinder";

interface PathFinderPanelProps {
  enabled: RelationshipKind[];
  toggle: (k: RelationshipKind) => void;
  reveal: () => void;
  pathStartId: string;
  onChangePathStart: (id: string) => void;
  graph: ProjectGraph;
  pathEndId: string;
  onChangePathEnd: (id: string) => void;
  onClearPath: () => void;
  pathMode: PathDirectionMode;
  onChangePathMode: (mode: PathDirectionMode) => void;
  pathResult: ShortestPathResult | null;
  onSelectNode: (nodeId: string) => void;
}

export function PathFinderPanel({
  enabled,
  toggle,
  reveal,
  pathStartId,
  onChangePathStart,
  graph,
  pathEndId,
  onChangePathEnd,
  onClearPath,
  pathMode,
  onChangePathMode,
  pathResult,
  onSelectNode,
}: PathFinderPanelProps) {
  return (
    <div className="flex-1 overflow-y-auto p-3 space-y-3">
      <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
        Trace Dependency Path
      </div>

      <div className="space-y-2">
        <div>
          <label
            htmlFor="path-from-select"
            className="block text-[11px] font-mono text-[var(--text-secondary)] mb-1"
          >
            Start File (A)
          </label>
          <select
            id="path-from-select"
            value={pathStartId}
            onChange={(e) => onChangePathStart(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-md text-xs font-mono bg-[var(--bg-canvas)] border border-[var(--border-default)] text-[var(--text-primary)]"
          >
            <option value="">-- Select source file --</option>
            {graph.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.path}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              onChangePathStart(pathEndId);
              onChangePathEnd(pathStartId);
            }}
            className="px-2.5 py-1 rounded text-[11px] font-mono bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] flex items-center gap-1.5 cursor-pointer"
          >
            <FontAwesomeIcon icon={faExchangeAlt} />
            Swap A / B
          </button>

          {(pathStartId || pathEndId) && (
            <button
              type="button"
              onClick={onClearPath}
              className="text-[11px] font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Clear trace
            </button>
          )}
        </div>

        <div>
          <label
            htmlFor="path-to-select"
            className="block text-[11px] font-mono text-[var(--text-secondary)] mb-1"
          >
            Target File (B)
          </label>
          <select
            id="path-to-select"
            value={pathEndId}
            onChange={(e) => onChangePathEnd(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-md text-xs font-mono bg-[var(--bg-canvas)] border border-[var(--border-default)] text-[var(--text-primary)]"
          >
            <option value="">-- Select target file --</option>
            {graph.nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.path}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="path-direction-mode"
            className="block text-[11px] font-mono text-[var(--text-secondary)] mb-1"
          >
            Traversal Direction
          </label>
          <select
            id="path-direction-mode"
            value={pathMode}
            onChange={(e) => onChangePathMode(e.target.value as PathDirectionMode)}
            className="w-full px-2.5 py-1.5 rounded-md text-xs font-mono bg-[var(--bg-canvas)] border border-[var(--border-default)] text-[var(--text-primary)]"
          >
            <option value="directed">Directed (follow arrows from A to B)</option>
            <option value="reverse">Reverse (follow arrows backwards from A)</option>
            <option value="undirected">Undirected Connection (Any link)</option>
          </select>
        </div>
      </div>

      <fieldset className="grid grid-cols-2 gap-1 text-xs text-[var(--text-secondary)]">
        <legend className="mb-1">Links on graph and trace</legend>
        {ALL_RELATIONSHIP_KINDS.map((k) => (
          <label key={k}>
            <input type="checkbox" checked={enabled.includes(k)} onChange={() => toggle(k)} />{" "}
            {RELATIONSHIP_VISUAL_META[k].label}
          </label>
        ))}
      </fieldset>
      <p className="text-xs text-[var(--text-secondary)]">
        Search all files using enabled links. Other filters can hide steps. Arrows always point from
        the referencing file to its dependency.
      </p>
      {pathStartId && pathEndId && pathResult && (
        <div className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
          {!pathResult.found ? (
            <div className="rounded-lg border border-[var(--status-warning)]/40 bg-[var(--status-warning-soft)] p-3 text-xs text-[var(--text-primary)]">
              No {pathMode} dependency path exists between these two files. Enable more link types
              or change direction. Disconnected files cannot be traced.
            </div>
          ) : (
            <div className="space-y-1.5">
              <div className="font-mono text-[11px] text-[var(--accent-secondary)] font-semibold">
                Shortest Path Found ({pathResult.steps.length}{" "}
                {pathResult.steps.length === 1 ? "hop" : "hops"})
              </div>
              <button className="underline text-xs" onClick={reveal}>
                Show entire trace and clear file filters
              </button>
              {pathResult.nodeIds.map((id, idx) => (
                <button
                  key={`${id}-${idx}`}
                  type="button"
                  onClick={() => onSelectNode(id)}
                  className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-raised)] hover:border-[var(--accent-secondary)] text-left cursor-pointer"
                >
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--accent-secondary-soft)] text-[var(--accent-secondary)]">
                    #{idx + 1}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-primary)] truncate">
                    {id} {idx > 0 && "(" + pathResult.steps[idx - 1].direction + ")"}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
