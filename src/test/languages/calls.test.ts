import { expect, it } from "vitest";
import { project } from "./project";
import { callPath } from "../../core/calls/paths";
import { validateGraph } from "../../core/contracts/validateGraph";
import { generateArchitectureMarkdownReport } from "../../core/export/markdown";
import { DEFAULT_ANALYSIS_OPTIONS } from "../../core/contracts/types";

it("traces direct calls and positional, assignment and return links across modules", async () => {
  const graph = await project({
    "calc.ts": "export function double(n:number){return n+n}",
    "main.ts":
      "import {double as transform} from './calc';\nexport function run(input:number){const result=transform(input);return result}\nexport function start(value:number){return run(value)}",
  });
  const refs = graph.references ?? [],
    defs = graph.nodes.flatMap((n) => n.symbols);
  const path = callPath(refs, defs.find((s) => s.name === "start")?.id ?? "", defs[0].id, false);
  expect(path?.map((r) => [r.name, r.confidence])).toEqual([
    ["run", "confirmed"],
    ["transform", "confirmed"],
  ]);
  expect(graph.flows?.map((f) => [f.kind, f.from, f.to])).toEqual([
    ["argument", "input", "n"],
    ["assignment", "double", "result"],
    ["argument", "value", "input"],
    ["return", "run", "start"],
  ]);
  const md = generateArchitectureMarkdownReport(graph);
  expect(md).toContain("argument (confirmed) input to n");
  expect(md).toContain("Static calls and data flow");
  expect(() =>
    validateGraph({ ...graph, flows: [{ ...graph.flows?.[0], callId: "unknown" }] }),
  ).toThrow();
  expect(() =>
    validateGraph({ ...graph, flows: [{ ...graph.flows?.[0], to: "other" }] }),
  ).toThrow();
});
it("keeps callbacks, reassignments, reflection, computed receivers and higher-order calls uncertain", async () => {
  const g = await project({
    "app.js":
      "function apply(cb){return cb()} function factory(){return apply} const obj={}; factory()(); obj[key](); Reflect.apply(factory,null,[]); missing(); let handle=apply;handle=factory;handle();",
  });
  const calls = g.references?.filter((r) => r.kind === "call") ?? [];
  expect(calls.filter((r) => r.targetId).map((r) => r.name)).toEqual(["factory"]);
  expect(calls.filter((r) => r.confidence === "unsupported")).toHaveLength(3);
  for (const name of ["cb", "missing", "handle"])
    expect(calls.find((c) => c.name === name)?.confidence).toBe("unresolved");
  expect(g.flows).toHaveLength(0);
});
it("tests recursion, inferred paths, overload ambiguity and stopping at unsupported targets", async () => {
  const g = await project({
    "app.py": "def first(a): return second(a)\ndef second(b): return first(b)",
    "X.java": "class X {void run(){ f(1); } void f(int i){} void f(String s){} }",
  });
  const a = g.nodes.find((f) => f.path === "app.py")?.symbols[0].id ?? "";
  expect(callPath(g.references ?? [], a, a, false)).toBeNull();
  expect(callPath(g.references ?? [], a, a, true)?.map((r) => r.name)).toEqual(["second", "first"]);
  expect(g.references?.find((r) => r.name === "f")?.method).toBe("ambiguous-symbol");
  expect(g.flows?.every((f) => f.confidence === "inferred")).toBe(true);
  expect(g.flows?.length).toBeGreaterThan(0);
});
it("respects analysis preferences and cancellation during resolution", async () => {
  const files = { "app.ts": "function f(){}f()" };
  const g = await project(files, {
    options: { ...DEFAULT_ANALYSIS_OPTIONS, includeSymbolEdges: false },
  });
  expect(g.references).toEqual([]);
  expect(g.flows).toEqual([]);
  const controller = new AbortController();
  await expect(
    project(files, {
      signal: controller.signal,
      onProgress(p) {
        if (p.stage === "resolving-imports") controller.abort();
      },
    }),
  ).rejects.toMatchObject({ name: "AbortError" });
});

it("treats same-class method calls as inferred and skips argument flows after spread", async () => {
  const g = await project({
    "lib.js":
      "class X { run(x){ return this.use(x) } use(y){return y} } function f(a,b){} f(...rest,x);",
    "lib.py": "class A:\n    def run(self,x): return self.use(x)\n    def use(self,n): return n",
  });
  expect(
    g.references?.filter((r) => r.method === "same-class-method" && r.confidence === "inferred"),
  ).toHaveLength(2);
  expect(g.flows?.filter((f) => f.kind === "argument").map((f) => f.to)).toEqual(["y", "n"]);
});
it("does not confuse module namespace calls or type-only imports with direct bindings", async () => {
  const g = await project({
    "x.ts": "export function api(){}",
    "app.ts": "import * as api from './x'; import type {api as typed} from './x'; api(); typed()",
  });
  expect(g.references?.filter((r) => r.kind === "call").map((r) => r.confidence)).toEqual([
    "unresolved",
    "unresolved",
  ]);
});
