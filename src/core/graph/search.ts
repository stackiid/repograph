import { technologyByName } from "../technologies/registry";
import { rulesForTech } from "../contracts/technologies";
import { languageProfile } from "../languages/catalog";
import { evidenceSearch, evidenceStates } from "../analysis/evidence";
import type { FileNode, ProjectGraph } from "../contracts/types";
import { relationshipKinds } from "../contracts/relationships";
type Test = (file: FileNode) => boolean;
const metrics: Record<string, (f: FileNode) => number | null> = {
  in: (f) => f.metrics.fanIn,
  out: (f) => f.metrics.fanOut,
  lines: (f) => f.lineCount,
  bytes: (f) => f.sizeBytes,
  depth: (f) => f.metrics.depthFromEntry,
  centrality: (f) => f.metrics.centralityScore,
  instability: (f) => f.metrics.instability,
  decisions: (f) => f.branches?.decisions ?? null,
};
function numeric(read: (typeof metrics)[string], value: string): Test | null {
  const m = /^(>=|<=|=|>|<)?(\d+(?:\.\d+)?)$/.exec(value);
  if (!m || !Number.isFinite(Number(m[2]))) return null;
  const n = Number(m[2]);
  return (f) => {
    const v = read(f);
    if (v == null) return false;
    switch (m[1]) {
      case ">=":
        return v >= n;
      case "<=":
        return v <= n;
      case ">":
        return v > n;
      case "<":
        return v < n;
      default:
        return v === n;
    }
  };
}
export function compileSearch(graph: ProjectGraph, raw: string) {
  const fail = (error: string) => ({ error, matches: (_: FileNode) => false });
  if (raw.length > 256) return fail("Use at most 256 characters.");
  const terms: string[] = [];
  let term = "",
    quoted = false;
  for (const c of raw.trim().toLowerCase()) {
    if (c === '"') quoted = !quoted;
    else if (!quoted && /\s/.test(c)) {
      if (term) terms.push(term);
      term = "";
    } else term += c;
  }
  if (quoted) return fail("Close the double quote.");
  if (term) terms.push(term);
  if (!term && raw.trim()) return fail("Enter a search term.");
  if (terms.length > 12) return fail("Use at most 12 conditions.");
  const tests: Test[] = [];
  let technology = "",
    evidence = "",
    scope: string | undefined;
  for (const t of new Set(terms)) {
    const split = t.indexOf(":"),
      field = split < 0 ? "" : t.slice(0, split),
      value = t.slice(split + 1);
    if (!value || split === 0) return fail("Supply a field and value.");
    const has = (s: string) => s.toLowerCase().includes(value);
    if (Object.prototype.hasOwnProperty.call(metrics, field)) {
      const test = numeric(metrics[field], value);
      if (!test) return fail("Expected a number, for example in:>=2.");
      tests.push(test);
      continue;
    }
    switch (field) {
      case "":
        tests.push(
          (f) => has(f.path) || f.symbols.some((s) => has(s.name)) || f.routesDetected.some(has),
        );
        break;
      case "tech": {
        const profile = technologyByName(value);
        if (!profile) return fail("Unknown Python technology. See Coverage.");
        technology = profile.id;
        break;
      }
      case "scope":
        scope = value;
        break;
      case "evidence":
        if (!["usage", "imported", "declared", "locked", "inferred"].includes(value))
          return fail("Use declared, imported, usage, inferred or locked.");
        evidence = value;
        break;
      case "path":
        tests.push((f) => has(f.path));
        break;
      case "filename":
      case "name":
        tests.push((f) => has(f.name));
        break;
      case "language":
      case "lang":
        tests.push((f) => {
          const p = languageProfile(f.language);
          return (
            f.language === value ||
            p?.id === value ||
            p?.name.toLowerCase() === value ||
            p?.badge.toLowerCase() === value ||
            p?.extensions.includes("." + value) === true
          );
        });
        break;
      case "symbol":
        tests.push((f) => f.symbols.some((s) => has(s.name)));
        break;
      case "route":
        tests.push((f) => f.routesDetected.some(has));
        break;
      case "edge": {
        if (!relationshipKinds.some((k) => k === value))
          return fail("Unknown edge kind. See Legend.");
        const ids = new Set<string>();
        for (const e of graph.edges)
          if (e.kinds.some((k) => k === value)) {
            ids.add(e.source);
            ids.add(e.target);
          }
        tests.push((f) => ids.has(f.id));
        break;
      }
      case "state": {
        if (!Object.prototype.hasOwnProperty.call(evidenceStates, value))
          return fail("Unknown evidence state. See Legend.");
        const ids = evidenceSearch(graph, t)!;
        tests.push((f) => ids.has(f.id));
        break;
      }
      default:
        return fail("Unknown field. See Search help.");
    }
  }
  if (technology || evidence || scope !== undefined)
    tests.push(
      (f) =>
        !!f.technologies?.some(
          (t) =>
            (!technology || technology === t.id) &&
            (!evidence || evidence === rulesForTech[t.rule]) &&
            (scope === undefined || (t.scope || ".").toLowerCase() === scope),
        ),
    );
  return { error: "", matches: (f: FileNode) => tests.every((test) => test(f)) };
}
