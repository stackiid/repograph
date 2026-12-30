import { reversePaths } from "../impact/changeImpact";
import { callPath } from "../calls/paths";
import type { RelationshipEdge, SymbolReference } from "../contracts/types";
import { hop, type Index } from "./revisionIndex";
import type { Emit, Focus, Hop } from "./model";

function alternative(index: Index, source: string, first: RelationshipEdge[], root: string) {
  const queue: [string, RelationshipEdge[]][] = [[source, []]],
    seen = new Set([source]);
  let inspected = 0;
  for (let i = 0; i < queue.length; i++) {
    const [file, steps] = queue[i];
    if (steps.length >= 8) continue;
    for (const e of index.outgoing.get(file) ?? []) {
      if (++inspected > 2000) return;
      if (seen.has(e.target) || e.id === first[0]?.id) continue;
      const path = [...steps, e];
      if (e.target === root) return path;
      seen.add(e.target);
      queue.push([e.target, path]);
    }
  }
}
const typeOnly = (e: RelationshipEdge) => e.evidence.every((h) => h.role === "type");
export function trace(
  index: Index,
  focus: Focus,
  emit: Emit,
  limits: Set<string>,
  inferred: boolean,
) {
  const { file: root, side: revision, symbol } = focus;
  const { queue, distance, path } = reversePaths(index.incoming, root);
  const target = symbol ? index.catalog.byId.get(symbol)?.symbol : undefined;
  const roots = { root, revision, symbol: target?.name };
  const label = root + (target ? " / " + target.name : "");
  const strength = (trail: Hop[]) =>
    trail.some((h) => h.confidence !== "confirmed")
      ? ("inferred" as const)
      : ("confirmed" as const);
  const refs = symbol ? (index.refs.get(symbol) ?? []) : [];
  const consumers = new Set(refs.map((r) => r.fileId));
  const shortlist = new Map<string, { rank: number; line: number; detail: string; trail: Hop[] }>();
  function suggest(file: string, rank: number, line: number, detail: string, trail: Hop[]) {
    if (
      (shortlist.get(file)?.rank ?? 9) > rank ||
      (rank === 1 && trail[0]?.kind === "call" && shortlist.get(file)?.trail[0]?.kind === "read")
    )
      shortlist.set(file, { rank, line, detail, trail });
  }
  function refHop(ref: SymbolReference): Hop {
    return {
      file: ref.fileId,
      line: ref.line,
      column: ref.column,
      kind: ref.kind,
      confidence: ref.confidence,
      to: index.catalog.byId.get(ref.targetId ?? "")?.file.id,
    };
  }
  for (const ref of refs.slice(0, 300)) {
    const file = ref.fileId;
    const trail = [refHop(ref)];
    const owner = index.catalog.byId.get(ref.ownerId ?? "")?.symbol;
    const name = owner ? owner.name + " · " : "";
    const flow = index.g.flows?.find((f) => f.callId === ref.id);
    emit({
      ...roots,
      section: "Impact",
      file,
      line: ref.line,
      kind: "binding",
      title: name + ref.kind + " of " + target?.name,
      detail:
        ref.method +
        " · " +
        ref.name +
        " resolves to " +
        label +
        ". " +
        ref.explanation +
        (flow ? " · " + flow.kind + " mapping, not runtime data flow." : ""),
      trail,
      confidence: strength(trail),
    });
    if (index.tests.tests.has(file) && ref.kind !== "type")
      suggest(
        file,
        1,
        ref.line,
        "Direct symbol " + ref.kind + " of " + label + ". " + ref.explanation,
        trail,
      );
  }
  if (refs.length > 300) limits.add("First 300 references per symbol.");
  let alternatives = 0;
  for (const file of queue.slice(1, 201)) {
    if ((distance.get(file) ?? 0) > 12) {
      limits.add("File impact depth limited to 12.");
      break;
    }
    const primary = path(file);
    const types = primary.some(typeOnly);
    const trail = primary.map(hop);
    const title = types
      ? "Type-only step"
      : primary.length > 1
        ? "Indirect dependent"
        : symbol && !consumers.has(file)
          ? "Module dependency only"
          : "Direct dependency";
    emit({
      ...roots,
      section: "Impact",
      file,
      kind: types ? "type" : primary.length > 1 ? "indirect" : "direct",
      line: trail[0].line,
      title,
      detail:
        label +
        " · " +
        primary.length +
        " file hops. " +
        (types
          ? "No value flow implied."
          : symbol && !consumers.has(file)
            ? "No direct reference to this binding was established."
            : "A dependency path does not prove execution."),
      trail,
      confidence: strength(trail),
      severity: "Context",
    });
    if (alternatives++ < 12 && primary.length < 8) {
      const alt = alternative(index, file, primary, root)?.map(hop);
      if (alt)
        emit({
          ...roots,
          section: "Impact",
          file,
          kind: "alternate",
          line: alt[0].line,
          title: "Alternate dependency path",
          detail: label + " · " + alt.length + " file hops",
          trail: alt,
          confidence: strength(alt),
          severity: "Context",
        });
    }
    if (!types && index.tests.tests.has(file))
      suggest(
        file,
        primary.length === 1 ? 2 : 3,
        trail[0].line,
        (primary.length === 1 ? "Direct import of " : "Transitive dependency on ") +
          label +
          " · inspect the assertion.",
        trail,
      );
  }
  if (queue.length > 201) limits.add("First 200 reachable files per starting point.");
  if (symbol && index.calls.length) {
    // Resolve each call chain from a real owner. No route crosses revision boundaries.
    const owners = new Set<string>();
    for (const call of index.calls)
      if (call.ownerId && distance.has(call.fileId) && !consumers.has(call.fileId))
        owners.add(call.ownerId);
    let count = 0;
    for (const id of owners) {
      if (++count > Math.max(2, Math.min(32, Math.floor(80000 / index.calls.length)))) {
        limits.add("Call paths capped by graph size.");
        break;
      }
      const chain = callPath(index.calls, id, symbol, inferred);
      if (!chain || chain.length < 2) continue;
      if (chain.length > 12) {
        limits.add("Call depth limited to 12.");
        continue;
      }
      const trail = chain.map(refHop);
      emit({
        ...roots,
        section: "Impact",
        kind: "calls",
        file: trail[0].file,
        line: trail[0].line,
        title: "Call chain · " + index.catalog.byId.get(id)?.symbol.name,
        detail: label + " · " + chain.length + " calls. Verify dynamic inputs separately.",
        trail,
        confidence: strength(trail),
      });
    }
  }
  for (const link of index.tests.bySource.get(root) ?? []) {
    if (link.line || shortlist.has(link.test)) continue;
    suggest(
      link.test,
      4,
      1,
      "Filename convention only · " + link.reason + ". No dependency evidence for " + label + ".",
      [],
    );
  }
  for (const [file, v] of shortlist) {
    emit({
      ...roots,
      ...v,
      section: "Tests",
      kind: v.rank === 4 ? "name only" : "test",
      file,
      title: v.rank === 4 ? "Weak lead only" : "Inspect test",
      confidence: v.rank === 4 ? "inferred" : strength(v.trail),
      severity: v.rank === 4 ? "Context" : "Review",
    });
  }
  if (![...shortlist.values()].some((v) => v.rank < 4))
    emit({
      ...roots,
      file: root,
      section: "Gaps",
      kind: "tests",
      title: "No linked test identified",
      detail: label + " · name matches alone cannot establish relevance.",
      confidence: "unknown",
    });
  if (focus.simulate)
    emit({
      ...roots,
      file: root,
      line: target?.line,
      section: "Changes",
      kind: "simulation",
      title: "What if I remove " + target?.name + "?",
      detail:
        "Assume only this export disappears. The graph is unchanged. Check known consumers and indirect paths. Runtime failures and safety are unknown.",
      confidence: "inferred",
    });
}
