import { expect, it } from "vitest";
import { project } from "../languages/project";
import { compileSearch } from "../../core/graph/search";
import { groupFiles } from "../../core/graph/groupFiles";
import { createInitialFilterState } from "../../features/graph-explorer/defaultFilters";
import { filterProjectGraphView } from "../../core/graph/filterProjectGraphView";
it("uses the same case insensitive criteria in tree and graph", async () => {
  const g = await project({
    "src/A.ts": "import './b'; export function Render(){}",
    "src/b.ts": "",
    "some folder/c.ts": "",
  });
  const searchQuery =
    "path:src name:a lang:typescript symbol:render state:confirmed edge:import out:>=1 lines:<10";
  expect(groupFiles(g, searchQuery)[0].files.map((n) => n.id)).toEqual(["src/A.ts"]);
  expect(
    filterProjectGraphView(g, { ...createInitialFilterState(), searchQuery }).nodes.map(
      (n) => n.id,
    ),
  ).toEqual(["src/A.ts"]);
  expect(groupFiles(g, 'path:"some folder"')).toHaveLength(1);
  expect(groupFiles(g, "in:>=9")).toHaveLength(0);
  expect(groupFiles(g, "")).toHaveLength(2);
});
it("fails closed on invalid input and handles 10000 files deterministically", async () => {
  const g = await project({ "foo.ts": "" });
  for (const q of [
    "foo:bar",
    "in:NaN",
    "symbol:",
    "state:x",
    "edge:no",
    "a ".repeat(13),
    "a".repeat(257),
    '"abc',
    "constructor:x",
  ]) {
    expect(compileSearch(g, q).error).toBeTruthy();
    expect(groupFiles(g, q)).toHaveLength(0);
  }
  g.nodes = Array.from({ length: 10000 }, (_, i) => ({
    ...g.nodes[0],
    id: String(i),
    lineCount: i,
  }));
  expect(groupFiles(g, "lang:typescript lines:>=9998")[0].files.map((f) => f.id)).toEqual([
    "9998",
    "9999",
  ]);
});
