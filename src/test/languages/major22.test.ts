import { expect, it } from "vitest";
import { project } from "./project";
import { profiles } from "../../core/languages/catalog";
import { samples } from "./samples";
const targets = (g: Awaited<ReturnType<typeof project>>) => g.edges.map((e) => e.target).sort();

it("appends the first five new language families in the approved order", () => {
  expect(profiles.slice(60, 65).map((p) => p.id)).toEqual([
    "coffeescript",
    "rescript",
    "purescript",
    "racket",
    "raku",
  ]);
  expect(samples.slice(60, 65)).toHaveLength(5);
});
it("masks comments, ordinary text and interpolated CoffeeScript paths", async () => {
  const g = await project({
    "main.coffee":
      '###\nrequire "./fake"\n###\nx = "require ./fake"\ny = require "./#{path}"\nz = require("./ok")',
    "fake.coffee": "x = 0",
    "ok.coffee": "foo = -> 3",
  });
  expect(targets(g)).toEqual(["ok.coffee"]);
  expect(g.unresolvedImports.map((e) => e.reason)).toContain("dynamic-expression");
});
it("follows multiline Racket requires and excludes unrelated literals", async () => {
  const g = await project({
    "a.rkt": '(require\n  (prefix-in a: "x.rkt")\n  "y.rkt")\n(displayln "bad.rkt")',
    "x.rkt": "(define a 1)",
    "y.rkt": "(define b 1)",
    "bad.rkt": "",
  });
  expect(targets(g)).toEqual(["x.rkt", "y.rkt"]);
});
it("keeps ReScript interfaces and named PureScript and Raku modules distinct", async () => {
  const g = await project({
    "Main.res": "open Billing",
    "billing.res": "let rate = 1",
    "billing.resi": "let rate: int",
    "M.purs": "module M where\nimport Billing",
    "lib/src.purs": "module Billing where",
    "main.raku": "need Billing;",
    "lib/a.rakumod": "unit module Billing;",
  });
  expect(targets(g)).toEqual(["billing.resi", "lib/a.rakumod", "lib/src.purs"]);
});
it("registers 70 languages with distinct badges and a 141-file sample", async () => {
  expect(profiles.slice(65).map((p) => p.id)).toEqual(["sml", "starlark", "cmake", "glsl", "hlsl"]);
  expect(samples).toHaveLength(70);
  expect(new Set(profiles.map((p) => p.badge)).size).toBe(70);
  const files: Record<string, string> = {};
  for (const [id, entry, code, lib, src, , other] of samples)
    for (const [p, v] of Object.entries({ [entry]: code, [lib]: src, ...other }))
      files[id + "/" + p] = v;
  const g = await project(files);
  expect(g.nodes).toHaveLength(141);
  expect(g.edges.map((e) => [e.source, e.target]).sort()).toEqual(
    samples.map(([id, a, , b]) => [id + "/" + a, id + "/" + b]).sort(),
  );
});
it("resolves BUILD and CMakeLists.txt by name, preserving plain text files", async () => {
  const g = await project({
    "src/BUILD": 'load(\n ":deps.bzl", "get")',
    "src/deps.bzl": "def get():\n    return 1",
    "docs.txt": "project(Bad)",
    "CMakeLists.txt": "ADD_SUBDIRECTORY(\n src)",
    "src/CMakeLists.txt": "project(Demo)",
  });
  expect(targets(g)).toEqual(["src/CMakeLists.txt", "src/deps.bzl"]);
  expect(g.nodes.find((n) => n.id === "docs.txt")?.language).toBe("other");
});
it("separates the shader families even when declarations have the same name", async () => {
  const g = await project({
    "run.vert": '#include "util.glsl"\n#include "util.hlsli"',
    "run.hlsl": '#include "util.hlsli"\n#include EXTRA',
    "util.glsl": "float run() { return 1.0; }",
    "util.hlsli": "float run() { return 0.0; }",
  });
  expect(g.edges.map((e) => [e.source, e.target]).sort()).toEqual([
    ["run.hlsl", "util.hlsli"],
    ["run.vert", "util.glsl"],
  ]);
  expect(g.unresolvedImports.map((i) => i.reason)).toContain("dynamic-expression");
});
it("links SML structure opens and filters comments out of ordinary source", async () => {
  const g = await project({
    "top.sml": '(* use "bad.sml"; *)\nopen Cost Goods',
    "cost.sml": "structure Cost = struct end",
    "defs.sml": "structure Goods = struct end",
    "bad.sml": "val bad = 1",
  });
  expect(targets(g)).toEqual(["cost.sml", "defs.sml"]);
});
it("keeps build references literal and follows CMake to C++ and shader inputs", async () => {
  const g = await project({
    "native/CMakeLists.txt":
      'add_executable(Demo\n src/run.cpp\n "fx/light.frag"\n \${GENERATED}/x.c)\ntarget_sources(Demo PRIVATE src/extra.c)',
    "native/src/run.cpp": '#include "device.hpp"',
    "native/src/device.hpp": "int run();",
    "native/src/extra.c": "int a;",
    "native/fx/light.frag": "void main() {}",
    "native/x.c": "int unexpected;",
  });
  expect(targets(g)).toEqual([
    "native/fx/light.frag",
    "native/src/device.hpp",
    "native/src/extra.c",
    "native/src/run.cpp",
  ]);
  expect(g.unresolvedImports.map((e) => e.reason)).toContain("dynamic-expression");
});
it("follows the correct nested Bazel workspace while leaving remote labels external", async () => {
  const g = await project({
    "src/MODULE.bazel": "module(name='demo')",
    "src/biz/BUILD.bazel": 'load("//tools:deps.bzl", "deps")\nload("@third//pkg:deps.bzl","deps2")',
    "tools/deps.bzl": "def other(): pass",
    "src/tools/deps.bzl": "def deps(): pass",
  });
  expect(targets(g)).toEqual(["src/tools/deps.bzl"]);
  expect(g.unresolvedImports.map((e) => e.reason)).toContain("external-package");
});
it("follows foreign JS bindings and shell launchers without guessing neighboring files", async () => {
  const g = await project({
    "src/Catalog.purs": "module Catalog where\nforeign import lookup :: String -> Int",
    "src/Catalog.js": "export const lookup = x=>1;",
    "src/Catalog.ts": "export const lookup = 2",
    "src/run.res": '@module("./Catalog.js") external lookup: string => int = "lookup"',
    "src/tool.coffee": "items = require './Catalog.js'",
    "launch.sh": "coffee src/tool.coffee\nracket start.rkt\nraku boot.raku",
    "start.rkt": "#lang racket",
    "boot.raku": "say 1;",
  });
  expect(g.edges.map((e) => [e.source, e.target]).sort()).toEqual([
    ["launch.sh", "boot.raku"],
    ["launch.sh", "src/tool.coffee"],
    ["launch.sh", "start.rkt"],
    ["src/Catalog.purs", "src/Catalog.js"],
    ["src/run.res", "src/Catalog.js"],
    ["src/tool.coffee", "src/Catalog.js"],
  ]);
});
it("uses source signatures when extensions are shared with Major-2.1", async () => {
  const g = await project({
    "a.scm": "#lang racket\n(define a 1)",
    "b.scm": "(define b 2)",
    "c.vsh": "#version 450\nvoid main() {}",
    "d.vsh": "module main\nfn main() {}",
    "e.ml": "structure Test = struct end",
    "f.ml": "let value = 1",
  });
  expect(Object.fromEntries(g.nodes.map((n) => [n.id, n.language]))).toEqual({
    "a.scm": "racket",
    "b.scm": "lisp",
    "c.vsh": "glsl",
    "d.vsh": "v",
    "e.ml": "sml",
    "f.ml": "ocaml",
  });
});
it("preserves cycles and source lines while reporting broken includes", async () => {
  const g = await project({
    "a.glsl": '// comment\n#include "b.glsl"',
    "b.glsl": '#include "a.glsl"',
    "x.rkt": '(require "oops.rkt)',
    "x.purs": "module X where\nimport Y",
    "x1.purs": "module Y where",
    "x2.purs": "module Y where",
  });
  expect(g.edges).toHaveLength(2);
  expect(g.edges.find((e) => e.source === "a.glsl")?.evidence[0].line).toBe(2);
  expect(g.cycles).toHaveLength(1);
  expect(g.unresolvedImports.map((e) => e.reason)).toContain("ambiguous-target");
  expect(g.diagnostics.some((d) => d.filePath === "x.rkt" && d.stage === "parser")).toBe(true);
});
it("detects script languages from an explicit shebang without requiring an extension", async () => {
  const g = await project({
    job: "#!/usr/bin/env raku\nsay 1;",
    "test-run": "#!/usr/bin/env coffee\nx = 1",
    run: "#!/usr/bin/racket\n(displayln 1)",
  });
  expect(Object.fromEntries(g.nodes.map((n) => [n.id, n.language]))).toEqual({
    job: "raku",
    "test-run": "coffeescript",
    run: "racket",
  });
});
