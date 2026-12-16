import type { FileNode, RelationshipEdge } from "../contracts/types";
import { stem, testConvention } from "./conventions";
export interface TestLink {
  test: string;
  source: string;
  reason: string;
  convention: string;
  confidence: string;
  line?: number;
  column?: number;
}
function key(file: FileNode, test: boolean) {
  const family = ["typescript", "tsx", "javascript", "jsx"].includes(file.language)
    ? "js"
    : file.language;
  return JSON.stringify([family, stem(file.path, test)]);
}
export function testRelationships(nodes: FileNode[], edges: RelationshipEdge[]) {
  const tests = new Map<string, string>(),
    names = new Map<string, FileNode[]>(),
    local = new Map<string, FileNode[]>();
  const bySource = new Map<string, TestLink[]>(),
    byTest = new Map<string, TestLink[]>(),
    ambiguous = new Set<string>();
  function append<T>(map: Map<string, T[]>, id: string, item: T) {
    const list = map.get(id) ?? [];
    list.push(item);
    map.set(id, list);
  }
  function link(item: TestLink) {
    append(bySource, item.source, item);
    append(byTest, item.test, item);
  }
  for (const f of nodes) {
    const reason = testConvention(f.path);
    if (reason) {
      tests.set(f.id, reason);
      continue;
    }
    if (f.analysisStatus !== "analyzed" || f.name.endsWith(".d.ts")) continue;
    const k = key(f, false);
    append(names, k, f);
    append(local, f.directory + "\0" + k, f);
  }
  for (const e of edges) {
    const convention = tests.get(e.source);
    if (!convention || tests.has(e.target)) continue;
    const evidence = e.evidence.find((v) => v.kind === "import" || v.kind === "dynamic-import");
    if (evidence)
      link({
        test: e.source,
        source: e.target,
        reason: "Direct " + evidence.kind + " via " + evidence.resolutionMethod,
        confidence: evidence.confidence,
        convention,
        line: evidence.line,
        column: evidence.column,
      });
  }
  for (const f of nodes) {
    const convention = tests.get(f.id);
    if (!convention || f.analysisStatus !== "analyzed") continue;
    const name = stem(f.path, true),
      k = key(f, true);
    if (!name || f.name === "test.py") continue;
    const dir = f.directory.replace(/(^|\/)__tests__$/i, "") || ".";
    const near = local.get(dir + "\0" + k);
    const options = near ?? names.get(k) ?? [];
    if (options.length > 1) {
      ambiguous.add(f.id);
      continue;
    }
    if (
      !options.length ||
      (!near &&
        (/^(?:index|main|app|utils?|helpers?|common|config)$/i.test(name) || name.length < 3))
    )
      continue;
    const source = options[0];
    const direct = byTest.get(f.id) ?? [];
    if (direct.some((r) => r.source === source.id || stem(r.source) === name)) continue;
    link({
      test: f.id,
      source: source.id,
      reason: near
        ? "Matching name in the same source folder"
        : "Unique matching name in the same language family",
      confidence: "inferred",
      convention,
    });
  }
  return { tests, bySource, byTest, ambiguous };
}
