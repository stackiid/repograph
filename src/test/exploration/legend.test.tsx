import { it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { GraphLegend } from "../../features/graph-explorer/GraphLegend";
import {
  CATEGORY_VISUAL_META,
  RELATIONSHIP_VISUAL_META,
  ALL_RELATIONSHIP_KINDS,
} from "../../shared/ui/IconMeta";
import { relationshipKinds } from "../../core/contracts/types";
import { evidenceStates } from "../../core/analysis/evidence";
it("documents all category labels, link codes, line patterns, evidence and state tags", () => {
  const legend = renderToStaticMarkup(<GraphLegend />);
  expect(ALL_RELATIONSHIP_KINDS).toEqual(relationshipKinds);
  for (const c of Object.values(CATEGORY_VISUAL_META)) {
    expect(legend).toContain(c.label);
    expect(legend).toContain(c.shortTag);
  }
  for (const k of relationshipKinds) {
    const m = RELATIONSHIP_VISUAL_META[k];
    expect(legend).toContain(m.shortCode);
    expect(legend).toContain("edge:" + k);
    if (m.strokeDasharray) expect(legend).toContain(m.strokeDasharray);
  }
  for (const state of Object.keys(evidenceStates)) expect(legend).toContain("state:" + state);
  for (const tag of [
    "SEL",
    "PIN",
    "PATH",
    "IN+OUT",
    "CYCLE",
    "ORPHAN?",
    "GROUP",
    "xN",
    "#",
    "inside",
    "minimap",
    "(+N)",
  ])
    expect(legend).toContain(tag);
});
