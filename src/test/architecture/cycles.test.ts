import { it, expect } from "vitest";
import { detectCircularDependencies as detect } from "../../core/graph/cycleDetector";
import { cycleWitness } from "../../core/graph/cycleWitness";
import { project } from "../languages/project";
const links = (pairs: string[]) => pairs.map((id) => ({ id, source: id[0], target: id[1] }));
it("finds stable components, every internal edge and exact closed paths", () => {
  const nodes = [..."abcdefg"],
    edges = links(["bc", "cb", "ab", "ba", "cd", "dd", "ef", "fe"]);
  const result = detect(nodes, edges);
  expect(result.cycles.map((c) => c.cyclePath.join(""))).toEqual(["aba", "dd", "efe"]);
  expect(result.cycles[0].nodeIds).toEqual([..."abc"]);
  expect(result.cycles[0].edgeIds).toEqual(["ab", "ba", "bc", "cb"]);
  expect(cycleWitness("b", edges, "c")).toEqual(["b", "c", "b"]);
  expect(result.cycleEdgeIds.has("cd")).toBe(false);
  expect(detect(nodes.reverse(), edges.reverse()).cycles).toEqual(result.cycles);
});
it("traverses a 20000 node chain and ring without recursion", () => {
  const ids = Array.from({ length: 20000 }, (_, i) => String(i));
  const edges = ids.slice(1).map((target, i) => ({ id: target, source: ids[i], target }));
  expect(detect(ids, edges).cycles).toEqual([]);
  edges.push({ id: "0", source: "19999", target: "0" });
  expect(detect(ids, edges).cycles[0].cyclePath).toEqual([...ids, "0"]);
});
it("preserves a self-import with its line evidence", async () => {
  const g = await project({ "self.ts": "import './self'" });
  expect(g.cycles[0]?.cyclePath).toEqual(["self.ts", "self.ts"]);
  expect(g.edges[0].evidence[0].line).toBe(1);
});
