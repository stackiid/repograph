import type { FileNode, SymbolDefinition } from "../contracts/types";
import { readSource } from "../source/document";
import { sourceLines } from "../source/lines";
import { findMoves } from "../comparison/renames";
import { keyOf, pairKey, hop, type Index } from "./revisionIndex";
import { unique, type Emit, type Focus, type Side, type Hop } from "./model";

function symbols(n: FileNode) {
  const m = new Map<string, SymbolDefinition[]>();
  for (const s of n.symbols) {
    const key = keyOf(s),
      group = m.get(key) ?? [];
    group.push(s);
    m.set(key, group);
  }
  return m;
}
function slices(text: string | undefined) {
  if (text === undefined) return () => undefined;
  const lines = Array.from(sourceLines(text));
  let budget = 8 * 1024 * 1024;
  return (s: SymbolDefinition) => {
    if (
      !s.column ||
      !s.endLine ||
      !s.endColumn ||
      s.endLine > lines.length ||
      budget < 0 ||
      s.endLine - s.line > 10000
    )
      return;
    const span = lines.slice(s.line - 1, s.endLine);
    if (!span.length) return;
    span[span.length - 1] = span[span.length - 1].slice(0, s.endColumn - 1);
    span[0] = span[0].slice(s.column - 1);
    const value = span.join("\n");
    budget -= value.length;
    return value;
  };
}
function api(s: SymbolDefinition) {
  return JSON.stringify([
    s.kind,
    s.exported,
    s.isDefaultExport,
    s.aliases,
    s.parameters,
    s.decorated,
    s.async,
  ]);
}
export function changedDeclarations(
  left: Index,
  right: Index,
  emit: Emit,
  seed: (f: Focus) => void,
) {
  const removed = new Set<string>(),
    added = new Set<string>();
  for (const file of unique([...left.nodes.keys(), ...right.nodes.keys()]).sort()) {
    const a = left.nodes.get(file),
      b = right.nodes.get(file);
    const item = { section: "Changes" as const, file };
    if (!a || !b) {
      const side = a ? "base" : "candidate";
      (a ? removed : added).add(file);
      emit({
        ...item,
        kind: "file",
        revision: side,
        title: a ? "File removed" : "File added",
        detail: "Present only in the " + side + " inventory. Verify exclusions.",
      });
      seed({ file, side });
      for (const s of (a ?? b)!.symbols.filter((s) => s.exported)) {
        emit({
          ...item,
          kind: "export",
          revision: side,
          line: s.line,
          title: (a ? "Removed export " : "Added export ") + s.name,
          detail: "File " + (a ? "removed" : "added"),
          symbol: s.name,
        });
        seed({ file, symbol: s.id, side });
      }
      continue;
    }
    const old = readSource(left.g, file),
      next = readSource(right.g, file);
    const known = old !== undefined && next !== undefined;
    if (!known)
      emit({
        file,
        section: "Gaps",
        revision: "both",
        kind: "source",
        confidence: "unknown",
        title: "Body change unknown",
        detail: "Missing comparable source. Only recorded structure can be compared.",
      });
    const before = symbols(a),
      after = symbols(b);
    const getA = slices(old === next ? undefined : old),
      getB = slices(old === next ? undefined : next);
    let changed = false,
      moved = false;
    for (const id of unique([...before.keys(), ...after.keys()]).sort()) {
      const x = before.get(id) ?? [],
        y = after.get(id) ?? [];
      const s = x[0],
        t = y[0],
        name = t?.name ?? s.name;
      if (x.length > 1 || y.length > 1) {
        if (!known || old !== next || x.length !== y.length)
          emit({
            ...item,
            section: "Gaps",
            revision: "both",
            line: t?.line ?? s.line,
            title: "Ambiguous declaration " + name,
            kind: "overload",
            confidence: "unknown",
            detail: "Repeated names or overloads. Check each declaration.",
          });
        continue;
      }
      const first = s && getA(s),
        second = t && getB(t);
      const body = first !== undefined && second !== undefined && first !== second;
      const lost = s?.exported && !t?.exported,
        created = t?.exported && !s?.exported;
      const publicChange =
        lost || created || (!!s && !!t && (s.exported || t.exported) && api(s) !== api(t));
      const site = { ...item, line: t?.line ?? s.line, oldLine: s?.line, symbol: name };
      if (!s || !t || api(s) !== api(t) || body) {
        changed = true;
        const title = lost
          ? "Removed export"
          : created
            ? "Added export"
            : publicChange
              ? "Changed export"
              : !s
                ? "Added declaration"
                : !t
                  ? "Removed declaration"
                  : "Declaration edited";
        const used = lost && (left.refs.get(s.id) ?? []).some((r) => r.fileId !== file);
        emit({
          ...site,
          kind: publicChange ? "export" : "declaration",
          revision: !t ? "base" : !s ? "candidate" : "both",
          title: title + " " + name,
          severity: used ? "Priority" : "Review",
          detail: used
            ? "A recorded consumer uses the removed export in the base. Check the old contract."
            : body
              ? "Text inside the declaration changed. Verify behavior."
              : "Recorded signature or export surface changed.",
        });
        if (s) seed({ file, symbol: s.id, side: "base" });
        if (t) seed({ file, symbol: t.id, side: "candidate" });
      } else {
        if (s.line !== t.line || s.column !== t.column) {
          moved = true;
          emit({
            ...site,
            kind: "position",
            revision: "both",
            severity: "Context",
            title: "Declaration moved · " + name,
            detail:
              "Line " +
              s.line +
              " to " +
              t.line +
              ". " +
              (known && first !== undefined
                ? "Recorded span text is unchanged."
                : "Body equality unknown."),
          });
        }
        if (known && old !== next && (first === undefined || second === undefined))
          emit({
            ...site,
            section: "Gaps",
            revision: "both",
            kind: "span",
            confidence: "unknown",
            title: "Declaration range unknown · " + name,
            detail: "Compare at file level.",
          });
      }
    }
    if (known && old !== next && !changed) {
      // A module may contain only imports. Count shifted evidence there too.
      // Strip a leading comment block only, never comment-like text in a literal.
      const stripHeading = (v: string) => {
        const lines = v.replace(/\r\n?/g, "\n").split("\n");
        let i = 0;
        const comment = file.endsWith(".py") ? /^\s*#/ : /^\s*\/\//;
        while (i < lines.length && (!lines[i].trim() || comment.test(lines[i]))) i++;
        return lines.slice(i).join("\n");
      };
      const shifted =
        moved ||
        left.outgoing.get(file)?.some((edge) => {
          const afterEdge = right.edges.get(pairKey(edge));
          return afterEdge && hop(edge).line !== hop(afterEdge).line;
        });
      const layout = shifted && stripHeading(old) === stripHeading(next);
      if (!layout) {
        emit({
          ...item,
          kind: "content",
          revision: "both",
          title: "File text changed",
          detail: "Outside a distinct comparable declaration. Behavior is unknown.",
        });
        seed({ file, side: "base" });
        seed({ file, side: "candidate" });
      }
    }
  }
  const moves = findMoves(left.g, right.g, removed, added);
  for (const [title, paths] of [
    ["Possible move", moves.possible],
    ["Ambiguous move", moves.ambiguous],
  ] as const)
    for (const detail of paths)
      emit({
        file: "",
        section: "Changes",
        revision: "both",
        kind: "move",
        title,
        detail: detail + ". Identical content only. Decisions stay on the original evidence.",
        confidence: "inferred",
      });
}

export function changedLinks(a: Index, b: Index, emit: Emit, seed: (f: Focus) => void) {
  for (const k of unique([...a.edges.keys(), ...b.edges.keys()]).sort()) {
    const left = a.edges.get(k),
      right = b.edges.get(k),
      link = (right ?? left)!;
    const row = {
      section: "Changes" as const,
      file: link.source,
      root: link.target,
      line: hop(link).line,
      oldLine: left && hop(left).line,
      trail: [hop(link)],
    };
    if (!left || !right) {
      const side = left ? "base" : "candidate";
      emit({
        ...row,
        kind: "relationship",
        revision: side,
        title: left ? "Dependency removed" : "Dependency added",
        detail: link.target,
      });
      seed({ file: link.source, side });
      seed({ file: link.target, side });
      continue;
    }
    type E = typeof link;
    const signature = (e: E, variant: "location" | "strength" | "role" | "kind") =>
      unique(
        e.evidence.map((v) =>
          JSON.stringify(
            variant === "location"
              ? [v.line, v.column, v.endLine, v.endColumn]
              : variant === "strength"
                ? [v.confidence, e.confidence]
                : variant === "role"
                  ? [v.role]
                  : [v.kind, v.specifier, v.symbolName, v.role, v.confidence, v.resolutionMethod],
          ),
        ),
      )
        .sort()
        .join(" ");
    const diff = (variant: Parameters<typeof signature>[1]) =>
      signature(left, variant) !== signature(right, variant);
    const role = diff("role"),
      strength = diff("strength"),
      other = diff("kind") || left.evidence.length !== right.evidence.length;
    if (role || strength || other) {
      for (const field of ["role", "strength", "kind"] as const) {
        if (
          field === "role" ? !role : field === "strength" ? !strength : !other || role || strength
        )
          continue;
        emit({
          ...row,
          revision: "both",
          kind: field,
          title:
            field === "role"
              ? "Type/value status changed"
              : field === "strength"
                ? "Evidence confidence changed"
                : "Relationship changed",
          detail:
            link.target +
            " · " +
            signature(left, field).slice(0, 250) +
            " to " +
            signature(right, field).slice(0, 250),
        });
      }
      seed({ file: link.source, side: "base" });
      seed({ file: link.source, side: "candidate" });
    } else if (diff("location"))
      emit({
        ...row,
        revision: "both",
        kind: "position",
        severity: "Context",
        title: "Evidence moved",
        detail: link.target + " · Line " + row.oldLine + " to " + row.line,
      });
  }
}
export function structural(current: Index, other: Index, revision: Side, emit: Emit) {
  const add = revision === "candidate";
  const cycles = new Set(other.cycles.map((c) => JSON.stringify([...c.nodeIds].sort())));
  const cell = { section: "Changes" as const, revision };
  for (const c of current.cycles) {
    if (cycles.has(JSON.stringify([...c.nodeIds].sort()))) continue;
    const trail = c.cyclePath
      .slice(1)
      .map((to, i) => hop(current.edges.get(c.cyclePath[i] + "\0" + to)!));
    const members = new Set(c.nodeIds);
    const closing = c.edgeIds.map((id) => id);
    const introduced = trail.find((h) => !other.edges.has(h.file + "\0" + h.to));
    const typeOnly = trail.every((h) => h.kind.endsWith("/ type"));
    emit({
      ...cell,
      kind: "cycle",
      file: introduced?.file ?? c.nodeIds[0],
      line: introduced?.line ?? trail[0]?.line,
      title: (add ? "New" : "Resolved") + " cycle" + (typeOnly ? " · type-only witness" : ""),
      detail:
        members.size +
        " members · " +
        closing.length +
        " internal links. Closed path within this revision.",
      trail,
    });
  }
  const ruleKey = (r: Index["rules"]["violations"][number]) =>
    [r.kind, pairKey(r.edge), r.reason].join("\0");
  const existing = new Set(other.rules.violations.map(ruleKey));
  for (const v of current.rules.violations)
    if (!existing.has(ruleKey(v)))
      emit({
        ...cell,
        kind: "violation",
        file: v.edge.source,
        line: hop(v.edge).line,
        trail: [hop(v.edge)],
        severity: add ? "Priority" : "Context",
        title: (add ? "New " : "Resolved ") + v.kind.toLowerCase() + " violation",
        detail: v.reason,
      });
  for (const file of current.route.keys())
    if (!other.route.has(file)) {
      const trail: Hop[] = [];
      let p = current.route.get(file);
      while (p && trail.length < 32) {
        trail.unshift(hop(p));
        p = current.route.get(p.source);
      }
      emit({
        ...cell,
        file,
        kind: "entry",
        title: add ? "Now reachable" : "No longer reachable",
        detail:
          (p ? "Truncated to the last 32 links. " : "") +
          (trail.length ? "Reachable from an entry in this revision." : "Entry point."),
        trail,
      });
    }
  if (!add)
    for (const [file, links] of current.tests.bySource) {
      const keep = new Set(other.tests.bySource.get(file)?.map((t) => t.test));
      for (const l of links)
        if (!keep.has(l.test))
          emit({
            ...cell,
            file: l.test,
            line: l.line ?? 1,
            kind: "lost test",
            title: "Test association lost",
            detail: file + " · " + l.reason,
            confidence: l.confidence === "confirmed" ? "confirmed" : "inferred",
          });
    }
}
