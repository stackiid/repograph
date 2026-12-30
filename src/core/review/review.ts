import type { ProjectGraph } from "../contracts/types";
import { validateGraph } from "../contracts/validateGraph";
import {
  check,
  order,
  type Plan,
  type Focus,
  type Review,
  type Finding,
  type Emit,
  type Side,
} from "./model";
import { indexRevision, type Index } from "./revisionIndex";
import { changedDeclarations, changedLinks, structural } from "./changes";
import { history } from "./history";
import { coverage } from "./coverage";
import { trace } from "./trace";
import { matchPatch } from "./patches";

export async function identity(g: ProjectGraph) {
  // Hash separate bounded inputs. Only opt-in local handoffs may carry this revision key.
  const encode = new TextEncoder();
  const digest = async (v: string) => {
    const h = await globalThis.crypto.subtle.digest("SHA-256", encode.encode(v));
    return Array.from(new Uint8Array(h), (b) => b.toString(16).padStart(2, "0")).join("");
  };
  const parts = [
    g.id,
    g.analyzedAt,
    g.schemaVersion,
    JSON.stringify(g.rules),
    JSON.stringify(g.optionsUsed),
  ];
  for (const records of [
    g.nodes,
    g.edges,
    g.references ?? [],
    g.unresolvedImports,
    g.excludedEntries,
  ]) {
    parts.push(String(records.length));
    for (let i = 0; i < records.length; i += 128)
      parts.push(await digest(JSON.stringify(records.slice(i, i + 128))));
  }
  const paths = Object.keys(g.sourceContents).sort();
  for (let i = 0; i < paths.length; i += 16)
    parts.push(
      ...(await Promise.all(
        paths.slice(i, i + 16).map((p) => digest(p + "\0" + g.sourceContents[p])),
      )),
    );
  return digest(JSON.stringify(parts));
}
function gaps(index: Index, revision: Side, emit: Emit) {
  for (const u of index.g.unresolvedImports) {
    if (u.reason === "external-package") continue;
    emit({
      section: "Gaps",
      revision,
      file: u.sourceFileId,
      line: u.line,
      kind: "resolution",
      title: u.reason,
      detail: "No supported local target at this site.",
      confidence: "unknown",
    });
  }
  for (const ref of index.g.references ?? []) {
    if (ref.targetId || ref.confidence === "confirmed") continue;
    if (
      ![
        "dynamic-expression",
        "member-dispatch",
        "ambiguous-binding",
        "shadowed-binding",
        "parameter",
      ].includes(ref.method) &&
      ref.kind !== "call"
    )
      continue;
    emit({
      section: "Gaps",
      revision,
      file: ref.fileId,
      line: ref.line,
      kind: "dispatch",
      title: ref.method,
      detail:
        "Unresolved reference · " + ref.kind + ". Verify runtime dispatch or local shadowing.",
      confidence: "unknown",
    });
  }
  for (const id of index.tests.ambiguous)
    emit({
      section: "Gaps",
      revision,
      file: id,
      kind: "tests",
      title: "Ambiguous test name",
      detail: "More than one source candidate.",
      confidence: "unknown",
    });
}
export async function review(plan: Plan): Promise<Review> {
  const g = validateGraph(plan.candidate),
    base = plan.base ? validateGraph(plan.base) : undefined;
  const rows: Finding[] = [],
    limits = new Set<string>(),
    counts = new Map<string, number>();
  const emit: Emit = (row) => {
    const n = counts.get(row.section) ?? 0;
    if (n >= 1500) {
      limits.add("First 1,500 " + row.section + " findings. Narrow the starting point.");
      return;
    }
    counts.set(row.section, n + 1);
    rows.push({ confidence: "confirmed", severity: "Review", ...row, line: row.line ?? 1 });
  };
  const right = indexRevision(g, plan.types, plan.inferred),
    left = base ? indexRevision(base, plan.types, plan.inferred) : undefined;
  const points = new Map<string, Focus>();
  function seed(f: Focus) {
    points.set(JSON.stringify(f), f);
  }
  const patchPaths = new Set<string>();
  if (plan.patch)
    for (const m of matchPatch(plan.patch, plan)) {
      const file = m.to ?? m.from ?? "";
      const valid = !m.stale && !m.binary && (m.base === "matched" || m.candidate === "matched");
      emit({
        revision: "patch",
        file,
        line: m.line,
        section: valid ? "Changes" : "Gaps",
        kind: "patch",
        title: m.stale
          ? "Context mismatch or unmatched path"
          : m.binary
            ? "Binary patch · unknown"
            : valid
              ? "Patch match"
              : "Unverified patch",
        detail:
          "Base " +
          m.base +
          ", candidate " +
          m.candidate +
          " · " +
          m.hunks +
          " hunks. " +
          (m.stale ? "Excluded from patch scope." : "This is a selector only."),
        confidence: valid ? "inferred" : "unknown",
      });
      if (valid) {
        if (m.from) patchPaths.add(m.from);
        if (m.to) {
          patchPaths.add(m.to);
          if (!left) seed({ side: "candidate", file: m.to });
        }
      }
    }
  if (left) {
    changedDeclarations(left, right, emit, seed);
    changedLinks(left, right, emit, seed);
    structural(left, right, "base", emit);
    structural(right, left, "candidate", emit);
    if (JSON.stringify(left.g.rules) !== JSON.stringify(g.rules))
      emit({
        section: "Changes",
        file: "",
        revision: "both",
        kind: "rules",
        title: "Rule baseline changed",
        detail: "Each revision uses its own rules. A violation can change without a file edit.",
      });
    if (
      JSON.stringify(left.g.optionsUsed) !== JSON.stringify(g.optionsUsed) ||
      left.g.excludedEntries.length !== g.excludedEntries.length
    )
      emit({
        section: "Gaps",
        file: "",
        revision: "both",
        kind: "scope",
        title: "Analysis scope differs",
        detail: "Review scanning, exclusions and settings before interpreting removals.",
        confidence: "unknown",
      });
  }
  if (plan.focus) {
    const { file, symbol, side, simulate } = plan.focus;
    const idx = side === "base" ? left : right;
    const found = idx?.nodes.get(file);
    check(
      found && (!symbol || found.symbols.some((s) => s.id === symbol && (!simulate || s.exported))),
      "Focus or export is unavailable in this revision.",
    );
    points.clear();
    seed(plan.focus);
  }
  const cap = Math.max(
    2,
    Math.min(
      48,
      Math.floor(400000 / (g.nodes.length + g.edges.length + (g.references?.length ?? 0) + 1)),
    ),
  );
  if (points.size > cap)
    limits.add(
      "Showing " +
        cap +
        " of " +
        points.size +
        " impact starting points. Choose one file or symbol to narrow the review.",
    );
  for (const f of [...points.values()]
    .sort((a, b) => Number(!!b.symbol) - Number(!!a.symbol))
    .slice(0, cap)) {
    const idx = f.side === "base" ? left : right;
    if (idx) trace(idx, f, emit, limits, plan.inferred);
  }
  if (left) gaps(left, "base", emit);
  gaps(right, "candidate", emit);
  if (plan.history)
    history(plan.history, emit, new Set([...right.nodes.keys(), ...(left?.nodes.keys() ?? [])]));
  const measured = coverage(plan, emit);
  const level = { Priority: 0, Review: 1, Context: 2 };
  rows.sort(
    (a, b) =>
      (a.rank ?? 0) - (b.rank ?? 0) ||
      level[a.severity] - level[b.severity] ||
      order(a.file, b.file) ||
      a.line - b.line ||
      order(a.title, b.title),
  );
  const mode = plan.focus?.simulate
    ? "Read-only simulation"
    : base
      ? "Two revisions"
      : plan.patch
        ? "Patch scope only"
        : "Single revision";
  const context = JSON.stringify([
    plan.focus?.side,
    plan.focus?.file,
    plan.focus?.symbol,
    !!plan.focus?.simulate,
  ]);
  for (const row of rows) if (row.kind !== "coverage") row.context = context;
  const key = globalThis.crypto?.subtle ? await identity(g) : "";
  const baseKey = base && key ? await identity(base) : "";
  return { key, baseKey, rows, limits: [...limits], mode, patchPaths: [...patchPaths], measured };
}
