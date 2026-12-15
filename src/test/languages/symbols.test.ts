import { expect, it } from "vitest";
import { project } from "./project";
import { validateGraph, validateWorkspace } from "../../core/contracts/validateGraph";
import { serializeProjectSnapshot, parseAndValidateSnapshotJson } from "../../core/export/snapshot";
import legacy from "../fixtures/legacy-v1.json";

it("indexes scoped functions, methods, components, named type and default exports with stable locations", async () => {
  const files = {
    "lib.tsx":
      "export type Id=number; export interface Person {id:Id} export class A { run(x: Id){return x;} } export function Card(){return <p/>} function f(x:number){return x}; export {f as format}; export default Card;",
    "api.ts": "export {format as print} from './lib';",
    "main.tsx":
      "import Widget, {type Person} from './lib'; import {print as show} from './api'; function Page(user:Person){ function local(){return show(user.id)} return <Widget/>}",
  };
  const a = await project(files),
    b = await project(files);
  const symbols = a.nodes.flatMap((n) => n.symbols);
  expect(symbols.map((s) => s.id)).toEqual(b.nodes.flatMap((n) => n.symbols.map((s) => s.id)));
  expect(a.references).toEqual(b.references);
  expect(symbols.map((s) => s.kind)).toEqual(
    expect.arrayContaining(["function", "class", "method", "interface", "type", "component"]),
  );
  expect(symbols.find((s) => s.name === "run")).toMatchObject({ scope: "A", parameters: ["x"] });
  expect(symbols.find((s) => s.name === "local")?.scope).toBe("Page");
  for (const [name, def] of [
    ["show", "f"],
    ["Widget", "Card"],
    ["Person", "Person"],
  ]) {
    const ref = a.references?.find((r) => r.name === name && r.fileId === "main.tsx");
    expect(ref?.targetId).toBe(symbols.find((s) => s.name === def)?.id);
    expect(ref?.endColumn).toBeGreaterThan(ref?.column ?? 0);
  }
  expect(parseAndValidateSnapshotJson(serializeProjectSnapshot(a)).references).toEqual(
    a.references,
  );
});
it("links cross-file aliases in Python, Java and Go without fabricating method bodies", async () => {
  const g = await project({
    "pkg/a.py": "from .b import f as compute\ncompute(1)",
    "pkg/b.py": "def f(x): return x",
    "Runner.java": "import demo.Lib; class Runner {void run(){Lib.compute(1);}}",
    "Lib.java": "package demo; public class Lib {public static int compute(int x){return x;}}",
    "go.mod": "module repo",
    "app.go": 'package main\nimport "repo/lib"\nfunc main(){math.Compute(1)}',
    "lib/util.go": "package math\nfunc Compute(x int) int {return x}",
  });
  for (const [path, target] of [
    ["pkg/a.py", "pkg/b.py"],
    ["Runner.java", "Lib.java"],
    ["app.go", "lib/util.go"],
  ]) {
    const call = g.references?.find((r) => r.fileId === path && r.kind === "call");
    expect(call?.targetId?.startsWith(target + "#"), path).toBe(true);
    expect(call?.confidence).toBe("inferred");
  }
});
it("isolates shadowed imports and rejects dangling links and invalid spans", async () => {
  const g = await project({
    "a.ts": "import {f} from './b';function test(f:()=>void){ f(); } f();",
    "b.ts": "export function f(){}",
  });
  const refs = g.references ?? [];
  expect(refs.map((r) => r.confidence)).toEqual(["unresolved", "confirmed"]);
  expect(g.edges[0].evidence.filter((e) => e.kind === "call-reference")).toHaveLength(1);
  expect(() =>
    validateGraph({ ...g, references: [{ ...refs[1], targetId: "missing" }] }),
  ).toThrow();
  expect(() => validateGraph({ ...g, references: [{ ...refs[1], endLine: 99 }] })).toThrow();
  expect(() => validateGraph({ ...g, references: [refs[1], refs[1]] })).toThrow();
});
it("upgrades old workspace and JSON without guessing prior references", () => {
  const graph = validateGraph(legacy);
  expect(graph.schemaVersion).toBe("1.2.0");
  expect(legacy.schemaVersion).toBe("1.0.0");
  expect(graph.references).toBeUndefined();
  expect(
    validateWorkspace({
      schemaVersion: legacy.schemaVersion,
      graph: legacy,
      id: legacy.id,
      name: legacy.name,
      isDemo: false,
      sourceOriginLabel: "ZIP",
      savedAt: legacy.analyzedAt,
      nodeCount: legacy.nodes.length,
      edgeCount: legacy.edges.length,
      includesSourceText: true,
      estimatedBytes: 123,
    }).graph,
  ).toEqual(graph);
});
