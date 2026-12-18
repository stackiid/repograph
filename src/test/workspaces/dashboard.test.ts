import { it, expect } from "vitest";
import { project } from "../languages/project";
import { projectSummary } from "../../core/persistence/projectSummary";
import { validateWorkspace } from "../../core/contracts/validateGraph";
it("derives dashboard counts from persisted evidence and distinguishes external imports", async () => {
  const graph = await project({
    "main.ts": "import './lib'; import 'pkg'; import './missing'",
    "lib.ts": "import './main'",
    "doc.md": "Hello",
  });
  const item = validateWorkspace({
    graph,
    id: graph.id,
    schemaVersion: graph.schemaVersion,
    name: graph.name,
    isDemo: false,
    sourceOriginLabel: graph.sourceOriginLabel,
    savedAt: graph.analyzedAt,
    nodeCount: 3,
    edgeCount: 2,
    estimatedBytes: 0,
    includesSourceText: true,
  });
  expect(projectSummary(item)).toEqual({
    files: 3,
    links: 2,
    cycles: 1,
    unresolved: 1,
    errors: 0,
    candidates: 0,
    analyzed: graph.analyzedAt,
    languages: [
      ["typescript", 2],
      ["markdown", 1],
    ],
  });
});
