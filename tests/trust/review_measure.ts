import { project } from "../../src/test/languages/project";
import { review } from "../../src/core/review/review";
import fs from "node:fs";
type Query = {
  language: string;
  case: string;
  partition: string;
  files: Record<string, string>;
  path: string;
  name: string;
  updated: string;
  expected: (string | number)[][];
};
async function run() {
  const input: Query[] = JSON.parse(fs.readFileSync(0, "utf8"));
  const results = [];
  for (const q of input.filter((c) => c.partition === process.argv[2])) {
    const base = await project(q.files),
      candidate = await project({ ...q.files, [q.path]: q.updated });
    const result = await review({ base, candidate, types: true, inferred: true });
    const refs = result.rows.filter(
      (r) =>
        r.revision === "candidate" &&
        r.kind === "binding" &&
        r.symbol === q.name &&
        r.root === q.path,
    );
    const actual = refs.map((r) => [r.file, r.line, r.trail?.[0].column, r.root, r.symbol]);
    const changed = result.rows.some(
      (r) => r.section === "Changes" && r.symbol === q.name && r.file === q.path,
    );
    const gaps = result.rows.filter((r) => r.kind === "dispatch" && r.revision === "candidate");
    results.push({
      language: q.language,
      case: q.case,
      expected: q.expected,
      actual,
      changed,
      gaps: gaps.map((r) => [r.file, r.line, r.title]),
    });
  }
  process.stdout.write(JSON.stringify(results, null, 1));
}
run();
