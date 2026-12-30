import { useState } from "react";
import { Select, Choice } from "@/shared/ui/controls/Select";
import { Button } from "@/shared/ui/controls/Button";
import { createInitialFilterState } from "../graph-explorer/defaultFilters";
import type { Explorer } from "./useExplorer";
import type { LinkScope } from "@/core/graph/filterProjectGraphView";
export function Neighborhood({ x }: { x: Explorer }) {
  const g = x.graph!;
  const [skip, hide] = useState(false);
  const [direction, choose] = useState(x.filter.focusDirection);
  const [depth, hops] = useState(x.filter.focusDepth);
  const [scope, change] = useState<LinkScope>(x.scope);
  const id = x.selected ?? x.filter.focusNodeId;
  const example = g.edges[0];
  return (
    <div className="folder-panel-content">
      <h3>File neighborhood</h3>
      {g.isDemo && !skip && example && (
        <div className="space-y-2">
          <p>
            Follow one import. Start at {example.source}, open Uses, then select the connection to{" "}
            {example.target} and choose Evidence.
          </p>
          <div className="explore-row">
            <Button onClick={() => x.jump(example.source)}>Select example file</Button>
            <Button onClick={() => hide(true)}>Skip guide</Button>
          </div>
        </div>
      )}
      <p>{id ?? "Select a file or search for a symbol in Jump to use its containing file."}</p>
      <p>
        {x.view.nodes.length} visible items · {g.nodes.length} files in the project. Impact counts
        keep the full scope.
      </p>
      <div className="flex flex-wrap gap-3 my-3">
        <label>
          Direction
          <Select value={direction} onValueChange={(v) => choose(v as typeof direction)}>
            <Choice value="both">Both</Choice>
            <Choice value="outgoing">Uses</Choice>
            <Choice value="incoming">Used by</Choice>
          </Select>
        </label>
        <label>
          Path length
          <Select value={String(depth)} onValueChange={(v) => hops(Number(v))}>
            {[1, 2, 3].map((n) => (
              <Choice key={n} value={String(n)}>
                {n === 1 ? "1 hop" : n + " hops"}
              </Choice>
            ))}
          </Select>
        </label>
        <label>
          Confidence
          <Select
            value={scope.confidence}
            onValueChange={(v) => change({ ...scope, confidence: v as LinkScope["confidence"] })}
          >
            <Choice value="all">Any confidence</Choice>
            <Choice value="confirmed">Confirmed</Choice>
            <Choice value="inferred">Inferred</Choice>
          </Select>
        </label>
        <label>
          Relationship
          <Select
            value={scope.role}
            onValueChange={(v) => change({ ...scope, role: v as LinkScope["role"] })}
          >
            <Choice value="all">Any role</Choice>
            <Choice value="type">Types</Choice>
            <Choice value="value">Values</Choice>
          </Select>
        </label>
      </div>
      <p>
        Mixed statements appear in both role filters. Lazy imports count as values. Applying
        replaces view filters.
      </p>
      <div className="explore-row">
        <Button
          disabled={!id}
          onClick={() => {
            if (!id) return;
            x.setValuesOnly(false);
            x.setScope(scope);
            x.setFilter(() => ({
              ...createInitialFilterState(),
              autoGroup: false,
              focusNodeId: id,
              focusDepth: depth,
              focusDirection: direction,
            }));
            x.show(null);
          }}
        >
          Show neighborhood
        </Button>
        <Button
          onClick={() => {
            x.reset();
            x.show(null);
          }}
        >
          Reset view
        </Button>
      </div>
    </div>
  );
}
