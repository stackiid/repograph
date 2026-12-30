import { bounded, check, relative, revision, type Plan, type Emit, type Review } from "./model";
import { readSource } from "../source/document";
export function coverage(plan: Plan, emit: Emit): Review["measured"] {
  const options = plan.coverage;
  if (!options) return;
  const { side, root, input } = options;
  const g = plan[side];
  check(
    g && revision(g) === options.revision,
    "Stale LCOV. Select the report again for the chosen revision.",
  );
  const prefix = root.trim().replace(/\\/g, "/").replace(/\/+$/, "");
  const files = new Map(g.nodes.map((n) => [n.id, n]));
  const result: NonNullable<Review["measured"]> = [];
  let file = "",
    skipped = 0,
    missing = 0;
  const seen = new Set<string>();
  let hits = new Map<number, number>();
  for (const record of bounded(input)) {
    if (!record || record.startsWith("#")) continue;
    if (record.startsWith("TN:") && !file) continue;
    if (record.startsWith("SF:")) {
      check(!file, "Unclosed LCOV section.");
      let raw = record.slice(3).replace(/\\/g, "/");
      if (prefix && raw.startsWith(prefix + "/")) raw = raw.slice(prefix.length + 1);
      file = relative(raw.replace(/^\.\//, ""));
      check(!seen.has(file), "Duplicate LCOV file. Merge the trace locally first.");
      seen.add(file);
      hits = new Map();
      continue;
    }
    check(file, "Missing LCOV file header.");
    if (record === "end_of_record") {
      const n = files.get(file);
      if (!n || readSource(g, file) === undefined || !hits.size) {
        missing++;
        emit({
          revision: side,
          section: "Gaps",
          file: n ? file : "",
          kind: "coverage",
          confidence: "unknown",
          title: "Coverage unknown",
          detail: "No mapped source or line records. Check the root and report version.",
        });
      } else {
        const lines = [...hits].sort(([a], [b]) => a - b);
        const touched = lines.filter(([, c]) => c > 0).length;
        result.push({ file, lines, side });
        emit({
          revision: side,
          section: "Tests",
          file,
          kind: "coverage",
          rank: 5,
          lines,
          line: lines[0][0],
          title: "Measured line hits",
          confidence: "inferred",
          detail:
            touched +
            " of " +
            lines.length +
            " reported lines have hits. User-attributed revision. No per-test or assertion evidence.",
        });
      }
      file = "";
      continue;
    }
    if (record.startsWith("DA:")) {
      const m = /^DA:(\d+),(\d+)(?:,[a-zA-Z0-9+/=_-]{1,128})?$/.exec(record);
      check(
        m && Number.isSafeInteger(+m[2]) && +m[1] > 0 && +m[1] < 10000000,
        "Malformed LCOV line record.",
      );
      const n = files.get(file);
      check(!n || +m[1] <= n.lineCount, "Stale LCOV line outside the chosen revision.");
      check(!hits.has(+m[1]), "Duplicate LCOV line. Merge the trace locally.");
      hits.set(+m[1], +m[2]);
      continue;
    }
    check(/^[A-Z][A-Z0-9_]*:/.test(record), "Malformed LCOV record.");
    skipped++;
  }
  check(!file && seen.size, "Empty or incomplete LCOV.");
  if (skipped || missing)
    emit({
      section: "Gaps",
      revision: side,
      file: "",
      kind: "coverage",
      title: "Limited LCOV match",
      confidence: "unknown",
      detail:
        skipped +
        " unsupported or summary fields ignored. " +
        missing +
        " sections without measured source.",
    });
  return result;
}
