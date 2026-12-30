import { project } from "../../src/test/languages/project";
import fs from "node:fs";
async function run() {
  const input = JSON.parse(fs.readFileSync(0, "utf8"));
  const out = [];
  for (const c of input) {
    const attempts = [];
    for (const files of c.revisions ?? [c.files]) {
      const g = await project(files);
      const targets = new Map(
        g.nodes.flatMap((n) => n.symbols.map((s) => [s.id, [n.id, s.name]] as const)),
      );
      attempts.push({
        links: g.edges.map((e) => [
          e.source,
          e.target,
          e.evidence.map((v) => [
            v.line,
            v.column,
            v.endLine,
            v.endColumn,
            v.role,
            v.confidence,
            v.kind,
          ]),
        ]),
        unknown: g.unresolvedImports.map((u) => [u.sourceFileId, u.line, u.reason]),
        syntax: g.nodes.filter((n) => n.analysisStatus === "parse-error").map((n) => n.id),
        calls: g.references
          ?.filter((r) => r.kind === "call" && r.targetId)
          .map((r) => [r.fileId, r.line, r.column, ...(targets.get(r.targetId!) ?? [])]),
      });
    }
    out.push({ id: c.id, attempts });
  }
  process.stdout.write(JSON.stringify(out));
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
