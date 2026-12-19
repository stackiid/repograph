import { TestsPanel } from "./TestsPanel";
import { ComponentsPanel } from "./ComponentsPanel";
import { RoutesPanel } from "./RoutesPanel";
import { useState } from "react";
import { useDialogFocus } from "@/shared/hooks/useDialogFocus";
import type { ProjectGraph, SavedWorkspaceRecord } from "@/core/contracts/types";
import { ImpactPanel } from "./ImpactPanel";
import "./insights.css";
import { ComparePanel } from "./ComparePanel";
import { ExtensionsPanel } from "../extensions/ExtensionsPanel";
import { ProfilesPanel } from "../profiles/ProfilesPanel";
import { DecisionsPanel, type DecisionContext } from "../decisions/DecisionsPanel";
import { DesignPanel } from "../design/DesignPanel";
const tabs = [
  "Impact",
  "Compare",
  "Routes",
  "Components",
  "Design system",
  "Tests",
  "Profiles",
  "Decisions",
  "Extensions",
] as const;
export type InsightTab = (typeof tabs)[number];
interface Props {
  decisions: DecisionContext;
  mark: (ids: Map<string, string>) => void;
  graph: ProjectGraph;
  saved: SavedWorkspaceRecord[];
  selected: string | null;
  initial: InsightTab;
  close: () => void;
  select: (id: string) => void;
  source: (id: string, line: number) => void;
}
export function InsightsDialog({
  decisions,
  mark,
  graph,
  saved,
  selected,
  initial,
  close,
  select,
  source,
}: Props) {
  const ref = useDialogFocus(true, close);
  const [tab, setTab] = useState(initial),
    [fileId, choose] = useState(selected ?? graph.nodes[0]?.id ?? "");
  const file = graph.nodes.find((n) => n.id === fileId);
  const nav = file ? { graph, file, source, select } : null;
  return (
    <div className="ins-shade" onClick={close}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="Project insights"
        className="ins-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <header>
          <h2>Project insights</h2>
          <button onClick={close}>Close</button>
        </header>
        <div role="group" aria-label="Insight views" className="ins-actions">
          {tabs.map((t) => (
            <button
              data-initial-focus={t === tab ? true : undefined}
              key={t}
              aria-pressed={t === tab}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <section key={tab} tabIndex={0} aria-label={tab}>
          {file && (tab === "Impact" || tab === "Components" || tab === "Tests") && (
            <label>
              Focus file
              <select value={fileId} onChange={(e) => choose(e.target.value)}>
                {graph.nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.path}
                  </option>
                ))}
              </select>
            </label>
          )}
          {tab === "Compare" && <ComparePanel graph={graph} saved={saved} />}
          {!nav && tab !== "Compare" && <p>No files in this project.</p>}
          {nav && tab === "Design system" && <DesignPanel {...nav} />}
          {nav && tab === "Decisions" && <DecisionsPanel context={decisions} {...nav} />}
          {nav && tab === "Profiles" && <ProfilesPanel {...nav} />}
          {nav && tab === "Extensions" && <ExtensionsPanel {...nav} mark={mark} />}
          {nav && tab === "Tests" && <TestsPanel key={fileId} {...nav} />}
          {nav && tab === "Components" && <ComponentsPanel key={fileId} {...nav} />}
          {nav && tab === "Routes" && <RoutesPanel {...nav} />}
          {nav && tab === "Impact" && <ImpactPanel key={fileId} {...nav} />}
        </section>
      </div>
    </div>
  );
}
