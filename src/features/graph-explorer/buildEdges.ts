import { MarkerType, type Edge } from "@xyflow/react";
import type { GraphView } from "@/core/graph/grouping";
import type { Appearance } from "../settings/appearance";
import { RELATIONSHIP_VISUAL_META } from "@/shared/ui/IconMeta";
export function buildEdges(
  view: GraphView,
  selected: string | null,
  edgeId: string | null,
  path: Set<string>,
  context: boolean,
  reduced: boolean,
  labels: boolean,
  style: Appearance["edge"],
  positions?: Record<string, { x: number; y: number }>,
): Edge[] {
  // Budget ambient motion independently of graph size. Always prioritize
  // the selected link, then the active path or the focused neighborhood.
  const budget = view.edges.length > 160 ? 16 : 48;
  let remaining = edgeId ? budget - 1 : budget;
  return view.edges.map((e, index): Edge => {
    const members = view.contributors.get(e.id);
    const picked = e.id === edgeId,
      trace = members ? members.some((m) => path.has(m.id)) : path.has(e.id);
    const neighbor = selected === e.source || selected === e.target;
    const meta = RELATIONSHIP_VISUAL_META[e.primaryKind];
    const color = picked
      ? "--accent-primary"
      : trace
        ? "--accent-primary"
        : neighbor
          ? selected === e.source
            ? "--accent-primary"
            : "--accent-secondary"
          : e.inCycle
            ? "--status-warning"
            : context
              ? "--edge-muted"
              : "--edge-default";
    const stroke = "var(" + color + ")",
      strokeWidth = picked || trace ? 3 : neighbor ? 2.4 : e.inCycle ? 2 : 1.85;
    const prefix = picked
      ? "SEL "
      : trace
        ? "PATH "
        : neighbor
          ? selected === e.source
            ? "Uses "
            : "Used by "
          : "";
    const count = members
      ? " x" + members.length
      : " :" +
        e.evidence[0]?.line +
        (e.evidence.length > 1 ? " (+" + (e.evidence.length - 1) + ")" : "");
    const label =
      prefix +
      meta.shortCode +
      count +
      (e.confidence === "inferred" ? " ?" : "") +
      (e.inCycle ? " CYCLE" : "");
    const a = positions?.[e.source],
      b = positions?.[e.target];
    const returns = e.source === e.target || (a && b && a.x > b.x && Math.abs(a.y - b.y) < 105);
    return {
      id: e.id,
      source: e.source,
      target: e.target,
      type: returns ? "returnLink" : style,
      animated: false,
      data:
        !reduced && (picked || ((!context || trace || neighbor) && remaining-- > 0))
          ? { phase: (index * 683) % 3200, cycle: e.inCycle }
          : undefined,
      className:
        picked || neighbor || trace
          ? "route-active"
          : context
            ? "route-subdued"
            : view.edges.length > 40
              ? "route-dense"
              : undefined,
      zIndex: picked ? 20 : trace ? 18 : neighbor ? 15 : e.inCycle ? 10 : 1,
      ariaLabel: [e.source + " to " + e.target, e.kinds.join(", "), e.confidence, label].join(", "),
      label:
        labels ||
        picked ||
        trace ||
        (neighbor && view.edges.length <= 80) ||
        (!!members && view.edges.length <= 40)
          ? label
          : undefined,
      labelStyle: {
        fill: "var(--text-primary)",
        fontFamily: "var(--code)",
        fontSize: 12,
        fontWeight: 600,
      },
      labelBgStyle: { fill: "var(--bg-raised)", stroke: "var(--border-default)" },
      labelBgPadding: [4, 3],
      labelBgBorderRadius: 4,
      style: {
        stroke,
        strokeWidth,
        strokeDasharray: e.confidence === "inferred" ? "6 4" : meta.strokeDasharray,
      },
      markerEnd: { type: MarkerType.ArrowClosed, width: 7, height: 7, color: stroke },
    };
  });
}
