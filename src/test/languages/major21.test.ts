import { it, expect } from "vitest";
import { project } from "./project";
import { classifyLanguage } from "../../core/archive/pathUtils";
import { profiles } from "../../core/languages/catalog";
import { ParserSession } from "../../core/analysis/incremental/parserSession";
import { compileSearch } from "../../core/graph/search";
import { samples } from "./samples";

it("resolves shared Objective-C suffixes and permits real C header imports", async () => {
  const g = await project({
    "model.m": "function y = answer(x)\ny = x;",
    "Foo.m": '#import "Foo.h"\n#include "api.h"\n@implementation Foo\n@end',
    "Foo.h": "@interface Foo\n@end",
    "api.h": "int f();",
    "vector.h": "namespace app {}",
  });
  expect(Object.fromEntries(g.nodes.map((n) => [n.id, n.language]))).toEqual({
    "model.m": "matlab",
    "Foo.m": "objectivec",
    "Foo.h": "objectivec",
    "api.h": "c",
    "vector.h": "cpp",
  });
  expect(g.edges.map((e) => e.target).sort()).toEqual(["Foo.h", "api.h"]);
});
it("tracks duplicate declared units and re-resolves cached importers after edits", async () => {
  const parserSession = new ParserSession();
  const inputs = {
    "Main.hs": "import Pricing",
    "one.hs": "module Pricing where",
    "two.hs": "module Pricing where",
  };
  const a = await project(inputs, { parserSession });
  expect(a.edges).toHaveLength(0);
  expect(a.unresolvedImports[0].reason).toBe("ambiguous-target");
  const b = await project({ ...inputs, "one.hs": "module Other where" }, { parserSession });
  expect(parserSession.stats.reused).toBe(2);
  expect(b.edges.map((e) => e.target)).toEqual(["two.hs"]);
});
it("finds the exact language families and file types without losing earlier formats", async () => {
  const files: Record<string, string> = {};
  for (const [id, path, code] of samples) files[id + "/" + path] = code;
  const g = await project(files);
  for (const p of profiles) {
    expect(
      g.nodes.filter(compileSearch(g, "lang:" + p.id).matches).map((n) => n.language),
      p.name,
    ).toEqual([p.id]);
  }
  expect(classifyLanguage("demo.tsx")).toBe("tsx");
  expect(classifyLanguage("demo.jsx")).toBe("jsx");
});
it("does not invent imports in comments, handles case and multiline unit lists", async () => {
  const graph = await project({
    "project.dpr": "program Test;\nuses \n  Alpha,\n  BETA;\n{ uses Fake; }",
    "a.pas": "unit ALPHA;",
    "b.pas": "unit Beta;",
    "fake.pas": "unit Fake;",
  });
  expect(graph.edges.map((e) => e.target).sort()).toEqual(["a.pas", "b.pas"]);
});

it("prefers the Ada spec and connects its body without conflating separate source paths", async () => {
  const g = await project({
    "main.adb": "with Jobs;",
    "jobs.ads": "package Jobs is\nend Jobs;",
    "jobs.adb": "package body Jobs is\nend Jobs;",
  });
  expect(g.edges.map((e) => [e.source, e.target]).sort()).toEqual([
    ["jobs.adb", "jobs.ads"],
    ["main.adb", "jobs.ads"],
  ]);
});
it("resolves nested Gleam modules and only literal shell commands", async () => {
  const g = await project({
    "src/api/run.gleam": "import user/tool",
    "src/user/tool.gleam": "pub fn f() { 0 }",
    "start.sh": "julia calc.jl\n# julia fake.jl",
    "calc.jl": "rate(n) = 1",
    "fake.jl": "rate(n) = 0",
  });
  expect(g.edges.map((e) => e.target).sort()).toEqual(["calc.jl", "src/user/tool.gleam"]);
});

it("distinguishes Perl and Prolog and follows source changes on the same path", async () => {
  const parserSession = new ParserSession();
  const a = await project({ "job.pl": "use strict;\nsub task { return 2; }" }, { parserSession });
  expect(a.nodes[0].language).toBe("perl");
  const b = await project({ "job.pl": "task(X) :- X is 2." }, { parserSession });
  expect(b.nodes[0].language).toBe("prolog");
  expect(parserSession.stats.reused).toBe(0);
});
it("prefers OCaml interfaces, traces multiline Solidity imports and leaves computed COBOL calls unbound", async () => {
  const g = await project({
    "start.ml": "open Tax",
    "tax.mli": "val rate : int",
    "tax.ml": "let rate = 1",
    "app.sol": 'import {\n Price\n} from "./Price.sol";',
    "Price.sol": "library Price {}",
    "app.cbl": "       CALL WS-NAME.",
  });
  expect(g.edges.map((e) => e.target).sort()).toEqual(["Price.sol", "tax.mli"]);
  expect(g.unresolvedImports.map((i) => i.reason)).toContain("dynamic-expression");
});
it("resolves explicit Python imports from Mojo without matching unrelated programs", async () => {
  const g = await project({
    "run.mojo": 'fn main():\n    var x = Python.import_module("catalog")',
    "catalog.py": "def run():\n    return 1",
    "catalog.js": "export function f() {}",
  });
  expect(g.edges.map((e) => e.target)).toEqual(["catalog.py"]);
});
it("distinguishes D from Dart, and handles grouped Nim imports", async () => {
  const g = await project({
    "main.d": "module main;",
    "main.dart": "void main(){}",
    "main.nim": "import lib/[one, two]",
    "lib/one.nim": "let a = 1",
    "lib/two.nim": "let b = 2",
  });
  expect(g.nodes.filter(compileSearch(g, "lang:d").matches).map((n) => n.id)).toEqual(["main.d"]);
  expect(g.edges.map((e) => e.target).sort()).toEqual(["lib/one.nim", "lib/two.nim"]);
});
it("preserves Tcl paths with spaces and never evaluates computed loads or glob imports", async () => {
  const g = await project({
    "main.tcl": 'source {my libs/lib.tcl}\nsource "$dir/other.tcl"',
    "my libs/lib.tcl": "proc add {} {}",
    "other.tcl": "proc sub {} {}",
    "demo.cr": 'require "./lib/*"',
    "lib/x.cr": "def a\nend",
  });
  expect(g.edges.map((e) => e.target)).toEqual(["my libs/lib.tcl"]);
  expect(g.unresolvedImports.filter((i) => i.reason === "dynamic-expression")).toHaveLength(2);
});
it("follows exact Haxe packages when two libraries contain a Tax class", async () => {
  const g = await project({
    "app.hx": "import north.Tax;",
    "east/Tax.hx": "package east; class Tax {}",
    "north/Tax.hx": "package north; class Tax {}",
  });
  expect(g.edges.map((e) => e.target)).toEqual(["north/Tax.hx"]);
});
it("distinguishes Apex and VBA, V and Verilog and follows local hardware includes", async () => {
  const g = await project({
    "old.cls": 'Attribute VB_Name = "Main"\nSub foo()\nEnd Sub',
    "new.cls": "global class Main { }",
    "prog.v": "module main\nfn main() {}",
    "clock.v": '\x60include "time.vh"\nmodule clock; endmodule',
    "time.vh": "\x60define FREQ 20",
  });
  expect(Object.fromEntries(g.nodes.map((n) => [n.id, n.language]))).toEqual({
    "old.cls": "vba",
    "new.cls": "apex",
    "prog.v": "v",
    "clock.v": "verilog",
    "time.vh": "verilog",
  });
  expect(g.edges.map((e) => e.target)).toEqual(["time.vh"]);
});
it("separates external VHDL packages from local entities and ignores comments and computed macro paths", async () => {
  const g = await project({
    "top.vhd": "use ieee.Tax.all;\nu: entity work.CLOCK port map (x);",
    "tax.vhd": "package tax is",
    "clock.vhd": "entity clock is",
    "a.sas": '%include "&path.sas";',
    "b.abap": "* INCLUDE Clock.",
  });
  expect(g.edges.map((e) => e.target)).toEqual(["clock.vhd"]);
  expect(g.unresolvedImports.map((i) => i.reason)).toContain("dynamic-expression");
});
it("recognizes 60 distinct languages with real links and retains their direction in mixed projects", async () => {
  const baseline = samples.slice(0, 60);
  expect(baseline).toHaveLength(60);
  expect(profiles.slice(0, 60).map((p) => p.id)).toEqual(baseline.map((s) => s[0]));
  const all: Record<string, string> = {};
  for (const [id, path, code, lib, src, , other] of baseline)
    for (const [k, v] of Object.entries({ [path]: code, [lib]: src, ...other }))
      all[id + "/" + k] = v;
  const graph = await project(all);
  expect(graph.nodes).toHaveLength(121);
  expect(graph.edges.map((e) => [e.source, e.target]).sort()).toEqual(
    baseline.map(([id, path, , lib]) => [id + "/" + path, id + "/" + lib]).sort(),
  );
});
