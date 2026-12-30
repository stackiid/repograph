import {
  bounded,
  check,
  relative,
  sections,
  levels,
  strengths,
  type Finding,
  type Pair,
  type Review,
} from "./model";
import { record } from "../contracts/guards";
import { coverageTotals } from "../export/redacted";
import { readSource } from "../source/document";
import { maskText } from "../security/secretScanner";
export const verdicts = ["Reviewed", "Needs investigation", "Accepted with reason"] as const;
export interface Decision {
  state: (typeof verdicts)[number];
  reason: string;
  binding: string;
}
// Accepted review findings are immutable. Memoize exact canonical input per measured row.
const canonical = new WeakMap<Finding, string>();
export function evidenceKey(row: Finding) {
  const cached = canonical.get(row);
  if (cached) return cached;
  const key = JSON.stringify([
    "evidence-v2",
    row.section,
    row.severity,
    row.confidence,
    row.rank,
    row.oldLine,
    row.lines,
    row.context,
    row.revision,
    row.kind,
    row.file,
    row.symbol,
    row.root,
    row.title,
    row.line,
    row.detail,
    row.trail,
  ]);
  if (row.lines) canonical.set(row, key);
  return key;
}
export function binding(review: Review) {
  return review.baseKey + "|" + review.key + "|" + review.mode;
}
const collisions = new WeakMap<Review, Set<string>>();
export function ambiguous(result: Review, row: Finding) {
  let duplicates = collisions.get(result);
  if (!duplicates) {
    duplicates = new Set<string>();
    const seen = new Set<string>();
    for (const item of result.rows) {
      const id = localId(item);
      if (seen.has(id)) duplicates.add(id);
      seen.add(id);
    }
    collisions.set(result, duplicates);
  }
  return duplicates.has(localId(row));
}
export function decisionStatus(row: Finding, review: Review, d?: Decision) {
  if (!d) return "Open";
  return !review.key ||
    ambiguous(review, row) ||
    d.binding !== binding(review) + "|" + evidenceKey(row)
    ? "Stale"
    : d.state;
}
export function localId(r: Finding) {
  return JSON.stringify([
    r.revision,
    r.file,
    r.kind,
    r.symbol,
    r.root,
    r.section,
    r.kind === "co-change" ? r.detail : r.title,
    r.kind === "coverage" ? null : r.line,
    r.trail?.[0]?.column,
  ]);
}
// Only an accepted replacement may invalidate prior decisions. An old result cannot revive them.
export function reconcile(review: Review, decisions: Map<string, Decision>) {
  const found = new Map<string, Finding | null>();
  for (const row of review.rows) {
    const key = localId(row);
    found.set(key, found.has(key) ? null : row);
  }
  const next = new Map(decisions);
  for (const [k, d] of decisions) {
    const row = found.get(k);
    if (!row || decisionStatus(row, review, d) === "Stale")
      next.set(k, { ...d, reason: "", binding: "" });
  }
  return next;
}
const notices = [
  "Static evidence only. Missing source, dynamic targets and exclusions limit conclusions.",
  "Line hits do not identify a test or prove an assertion. No project code or tests were run.",
  "Prioritize verified changes and inspect their original sources. No private notes or raw evidence files included.",
];
function counts(g: Pair["candidate"]) {
  const c = coverageTotals(g);
  return {
    files: c.files,
    links: c.links,
    analyzed: c.analyzed,
    partial: c.partial,
    excluded: g.excludedEntries.length,
    retained: Object.keys(g.sourceContents).length,
  };
}
const reasons: Record<string, string> = {
  export: "Export surface",
  declaration: "Declaration edit",
  position: "Position only",
  simulation: "Hypothetical removal",
  move: "Possible move",
  violation: "Rule difference",
  relationship: "Dependency difference",
  binding: "Symbol reference",
  type: "Type step",
  calls: "Supported calls",
  direct: "Direct file",
  indirect: "Indirect file",
  cycle: "Cycle membership",
  entry: "Reachability",
  strength: "Confidence",
  role: "Type or value",
  dispatch: "Unknown dispatch",
  resolution: "Unresolved target",
  test: "Related test",
  "lost test": "Lost test association",
  "name only": "Name only",
  coverage: "Line evidence",
  patch: "Patch scope",
  history: "History",
  source: "Source unavailable",
};
export function makeReport(
  pair: Pair,
  result: Review,
  decisions: Map<string, Decision>,
  details = false,
) {
  const items = result.rows.slice(0, 2000).map((r) => {
    const path = details && r.file ? relative(r.file) : undefined;
    // Even the path-enabled mode never exports labels, snippets, reason text or attachments.
    const reason =
      r.kind === "test"
        ? ["Related test", "Direct symbol", "Direct import", "Transitive path"][r.rank ?? 0]
        : (reasons[r.kind] ?? "Review item");
    return {
      section: r.section,
      revision: r.revision,
      reason,
      priority: r.severity,
      confidence: r.confidence,
      status: decisionStatus(r, result, decisions.get(localId(r))),
      ...(path ? { path, line: r.line } : {}),
    };
  });
  return {
    format: "repograph-review/1",
    scope: details ? "Local paths" : "Redacted",
    mode: result.mode,
    base: pair.base ? counts(pair.base) : null,
    candidate: counts(pair.candidate),
    total: result.rows.length,
    ...(details && result.key ? { key: result.key } : {}),
    limits: [
      ...notices,
      ...result.limits,
      ...(result.rows.length > items.length ? ["Only the first 2,000 rows are included."] : []),
    ],
    items,
  };
}
export type Report = ReturnType<typeof makeReport>;
export function serialize(report: Report) {
  const json = JSON.stringify(report, null, 2);
  check(
    new TextEncoder().encode(json).length <= 4194304,
    "Report exceeds 4 MiB. Remove paths or narrow the scope.",
  );
  return json;
}
export function readReport(text: string): Report {
  bounded(text);
  const r: unknown = JSON.parse(text);
  check(
    record(r) &&
      r.format === "repograph-review/1" &&
      (r.scope === "Redacted" || r.scope === "Local paths") &&
      typeof r.mode === "string" &&
      r.mode.length <= 64 &&
      Number.isSafeInteger(r.total) &&
      Array.isArray(r.items) &&
      r.items.length <= 2000 &&
      typeof r.total === "number" &&
      r.total >= r.items.length &&
      Array.isArray(r.limits) &&
      r.limits.length <= 40 &&
      r.limits.every((l) => typeof l === "string" && l.length < 500),
    "Invalid local review.",
  );
  const validCount = (v: unknown) => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
  for (const v of [r.candidate, ...(r.base === null ? [] : [r.base])])
    check(
      record(v) &&
        ["links", "files", "retained", "partial", "analyzed", "excluded"].every((k) =>
          validCount(v[k]),
        ),
      "Invalid input summary.",
    );
  check(
    r.key === undefined ||
      (r.scope === "Local paths" && typeof r.key === "string" && /^[a-f0-9]{64}$/.test(r.key)),
    "Invalid association key.",
  );
  for (const i of r.items) {
    check(
      record(i) &&
        sections.some((s) => s === i.section) &&
        levels.some((s) => s === i.priority) &&
        strengths.some((s) => s === i.confidence) &&
        ["base", "candidate", "both", "patch", "annotation"].some((s) => s === i.revision) &&
        typeof i.reason === "string" &&
        i.reason.length <= 80 &&
        [...verdicts, "Open", "Stale"].some((s) => s === i.status),
      "Malformed review item.",
    );
    if (i.path !== undefined)
      check(
        r.scope === "Local paths" &&
          typeof i.path === "string" &&
          relative(i.path) &&
          validCount(i.line) &&
          Number(i.line) > 0,
        "Invalid review location.",
      );
  }
  return r as unknown as Report;
}
export function canJump(
  g: Pair["candidate"],
  key: string,
  report: Report,
  item: Report["items"][number],
) {
  return (
    !!key &&
    report.scope === "Local paths" &&
    key === report.key &&
    !!item.path &&
    !!item.line &&
    ["candidate", "both"].includes(item.revision) &&
    readSource(g, item.path) !== undefined &&
    g.nodes.some((n) => n.id === item.path && n.lineCount >= item.line!)
  );
}
const escape = (s: string) =>
  maskText(s).replace(/[^\p{Letter}\p{Number} /.-]/gu, (c) => "&#" + c.codePointAt(0) + ";");
export function markdown(r: Report) {
  const lines = ["# RepoGraph change review", "", r.scope + " · " + r.mode, ""];
  for (const [k, c] of [
    ["Base", r.base],
    ["Candidate", r.candidate],
  ] as const)
    if (c)
      lines.push(
        "## " + k,
        "",
        c.files +
          " files, " +
          c.links +
          " links, " +
          c.analyzed +
          " analyzed, " +
          c.partial +
          " partial, " +
          c.retained +
          " with text, " +
          c.excluded +
          " excluded.",
        "",
      );
  lines.push("## Limitations", "", ...r.limits.map((t) => "- " + t), "");
  for (const s of sections) {
    const items = r.items.filter((i) => i.section === s);
    lines.push("## " + s + " (" + items.length + ")", "");
    for (const i of items)
      lines.push(
        "- " +
          [
            i.revision,
            i.reason,
            i.priority,
            i.confidence,
            i.status,
            i.path ? escape(i.path) + " line " + i.line : "",
          ]
            .filter(Boolean)
            .join(" · "),
      );
    lines.push("");
  }
  return lines.join("\n");
}
