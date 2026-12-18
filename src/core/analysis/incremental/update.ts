import type { ProjectGraph } from "../../contracts/types";
import { validateGraph } from "../../contracts/validateGraph";
import { applyRules } from "../../rules/apply";

// An explicit update keeps workspace identity and user-authored architecture rules.
export function updateGraph(previous: ProjectGraph, analysis: ProjectGraph) {
  return validateGraph(
    applyRules(
      { ...analysis, id: previous.id, name: previous.name, isDemo: previous.isDemo },
      previous.rules,
    ),
  );
}
