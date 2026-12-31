import { CloseButton } from "@/shared/ui/controls/CloseButton";
import { ReviewChanges } from "../change-review/ReviewChanges";
import { TechnologyPanel } from "../technologies/TechnologyPanel";
import { Dialog } from "@/shared/ui/overlays/Dialog";
import { Button } from "@/shared/ui/controls/Button";
import { Select, Choice } from "@/shared/ui/controls/Select";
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
import { ReviewRail, type Health, type InsightTab } from "./ReviewRail";
import { ReviewOverview } from "./ReviewOverview";
import { SymbolPanel } from "../symbols/SymbolPanel";
import { CallsPanel } from "../calls/CallsPanel";
import { evidence } from "./evidence";
import "./review.css";
export type { InsightTab } from "./ReviewRail";
interface Props {
  showFiles: (term: string) => void;
  health: Health;
  decisions: DecisionContext;
  mark: (ids: Map<string, string>) => void;
  graph: ProjectGraph;
  saved: SavedWorkspaceRecord[];
  previous?: ProjectGraph;
  selected: string | null;
  suspended?: boolean;
  initial: InsightTab;
  close: () => void;
  select: (id: string) => void;
  source: (id: string, line: number) => void;
}
export function InsightsDialog({
  suspended = false,
  showFiles,
  health,
  decisions,
  mark,
  graph,
  saved,
  selected,
  previous,
  initial,
  close,
  select,
  source,
}: Props) {
  const { ref, dismiss } = useDialogFocus(!suspended, close, undefined, undefined, ".editor-body");
  const [visited, mounted] = useState(initial === "Review changes");
  function setTab(next: InsightTab) {
    if (next === "Review changes") mounted(true);
    activate(next);
  }
  const [tab, activate] = useState(initial),
    [fileId, choose] = useState(
      graph.nodes.find((n) => n.id === selected)?.id ?? graph.nodes[0]?.id ?? "",
    );
  const file = graph.nodes.find((n) => n.id === fileId);
  const nav = file ? { graph, file, source, select } : null;
  return (
    <div className="ins-shade" hidden={suspended} onClick={dismiss}>
      <Dialog
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label="Project insights"
        className="ins-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <header role="presentation">
          <div>
            <h2>Project insights</h2>
            <small>
              {graph.name} · {graph.nodes.length} files · {graph.edges.length} links
            </small>
          </div>
          <CloseButton onClick={dismiss} />
        </header>
        <div className="review-layout">
          <ReviewRail active={tab} change={setTab} healthView={health} />
          {tab !== "Review changes" && (
            <section className="review-content" key={tab} tabIndex={0} aria-label={tab}>
              <div className="review-context">
                <h3>{tab}</h3>
                <p>{evidence[tab]}</p>
              </div>
              {file &&
                (tab === "Overview" ||
                  tab === "Impact" ||
                  tab === "Components" ||
                  tab === "Tests") && (
                  <label>
                    Focus file
                    <Select value={fileId} onValueChange={(choiceValue) => choose(choiceValue)}>
                      {graph.nodes.map((n) => (
                        <Choice key={n.id} value={n.id}>
                          {n.path}
                        </Choice>
                      ))}
                    </Select>
                  </label>
                )}
              {nav && tab === "Overview" && (
                <ReviewOverview
                  nav={nav}
                  impact={(id) => {
                    choose(id);
                    setTab("Impact");
                  }}
                  health={health}
                />
              )}
              {nav && tab === "Technologies" && <TechnologyPanel nav={nav} showFiles={showFiles} />}
              {nav && tab === "Symbols" && (
                <SymbolPanel graph={graph} onSelectNode={select} onOpenSourceAtLine={source} />
              )}
              {nav && tab === "Calls & flow" && (
                <CallsPanel graph={graph} onSelectNode={select} onOpenSourceAtLine={source} />
              )}
              {(tab === "Impact" || tab === "Compare") && (
                <Button onClick={() => setTab("Review changes")}>Start a change review</Button>
              )}
              {tab === "Compare" && (
                <ComparePanel previous={previous} graph={graph} saved={saved} />
              )}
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
          )}
          {visited && (
            <section
              className="review-content"
              hidden={tab !== "Review changes"}
              tabIndex={0}
              aria-label="Review changes"
            >
              <div className="review-context">
                <h3>Review changes</h3>
                <p>{evidence["Review changes"]}</p>
              </div>
              <ReviewChanges
                key={graph.id + graph.analyzedAt}
                context={{ graph, previous, saved }}
              />
            </section>
          )}
        </div>
      </Dialog>
    </div>
  );
}
