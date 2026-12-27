import { it, expect } from "vitest";
import { colorRows } from "../../features/source-viewer/syntax";
import type { LanguageId } from "../../core/contracts/types";

const cases: Record<LanguageId, string> = {
  objectivec: "@interface Invoice : NSObject\n- (void)pay;\n@end",
  haskell: "module Billing.Tax where\nrate :: Int -> Int\nrate n = n + 1",
  scala: "package billing\nclass Price { def total = 10 }",
  delphi:
    "unit Billing;\ninterface\nprocedure Pay;\nimplementation\nprocedure Pay; begin end;\nend.",
  fortran:
    "module pricing\ncontains\ninteger function rate(x)\ninteger :: x\nrate=x+1\nend function\nend module",
  erlang: "-module(tax).\n-export([rate/1]).\nrate(N) -> N+1.",
  julia: "module Tax\nrate(n) = n+1\nend",
  clojure: "(ns app.billing)\n(defn rate [n] (+ n 1))",
  gleam: "pub fn rate(n: Int) -> Int { n + 1 }",
  ada: "package Pricing is\n  procedure Pay;\nend Pricing;",
  fsharp: "module Billing\nlet total n = n + 1",
  ocaml: "let total n = n + 1",
  cobol: "       01 UNIT-PRICE PIC 9(5).",
  prolog: ":- module(prices, [total/2]).\ntotal(X,Y) :- Y is X+1.",
  solidity:
    "pragma solidity ^0.8.20;\nlibrary Price { function total() internal pure returns(uint){ return 4; } }",
  mojo: "fn sum_items(n: Int) -> Int:\n    return n + 1",
  odin: "package billing\npay :: proc() {}",
  elm: "module Shop.Tax exposing (rate)\nrate n = n + 1",
  d: "module shop.total;\nint compute() { return 42; }",
  nim: "proc total*(n: int): int = n + 1",
  crystal: "module Billing\n  def self.total(n : Int32)\n    n + 1\n  end\nend",
  haxe: "package shop;\nclass Tax { public static function rate() { return 10; } }",
  v: "module billing\npub fn total() int { return 42 }",
  tcl: "proc rate {n} { return [expr {$n+1}] }",
  awk: "function total(x) { return x+1 }",
  abap: "FORM total.\n  WRITE 42.\nENDFORM.",
  apex: "public with sharing class OrderRules {\n  public static void validate() {}\n}",
  sas: "%macro total(n);\n  %put &n;\n%mend;",
  verilog: "module counter(input wire clk);\nendmodule",
  vhdl: "package Tax is\n  constant rate : integer := 3;\nend package Tax;",
  coffeescript: "exports.double = (n) -> n * 2",
  rescript: "let double = n => n * 2",
  purescript: "module Shop.Price where\nimport Prelude\ntotal :: Int -> Int\ntotal n = n + 1",
  racket: "#lang racket\n(provide total)\n(define (total n) (+ n 1))",
  raku: "unit module Shop::Tax;\nsub total($n) is export { $n + 1 }",
  sml: "structure Cost = struct\n  fun total n = n + 1\nend;",
  starlark: "def price(n):\n    return n + 1",
  cmake: 'function(price n)\n  message(STATUS "price")\nendfunction()',
  glsl: "float gain(float n) { return n * 2.0; }",
  hlsl: "float4 tint() { return float4(1,0,0,1); }",
  sql: "CREATE TABLE Users (id INT);",
  shell: "function greet() { echo ok; }",
  csharp: "namespace Tools; public class Calc {}",
  powershell: "function Get-ItemName { return 1 }",
  cpp: "inline int run(){return 1;}",
  c: "int run(void);",
  rust: "pub fn run() {}",
  php: "<?php function run(){ return 1; }",
  kotlin: "package tools\nfun run() = 1",
  lua: "local M = {}\nfunction M.run() return 1 end\nreturn M",
  assembly: "compute:\n ret",
  swift: "public struct Job { func run() {} }",
  ruby: "def run\n  42\nend",
  dart: "int run() => 1;",
  r: "run <- function(x) x + 1",
  nix: "{ value = 5; }",
  gdscript: "class_name Tool\nfunc run():\n    return 42",
  vbnet: "Namespace Widgets\nPublic Class Widget\nEnd Class\nEnd Namespace",
  vba: 'Attribute VB_Name = "Tools"\nPublic Sub Run()\nEnd Sub',
  groovy: "package widgets\nclass Tool {}",
  perl: "package Tools;\nsub run { return 1; }\n1;",
  matlab: "function y = compute(x)\ny = x + 1;\nend",
  zig: "pub fn run() void {}",
  lisp: "(defun run (x) (+ x 1))",
  elixir: "defmodule Shop.Tool do\n  def open(), do: 1\nend",
  typescript: "const price: number = 5;",
  javascript: "export function get(key) { return table[key]; }",
  jsx: 'const el = <a href="/">Link</a>',
  tsx: 'const el: Element = <a href="/">Link</a>',
  python: "def load(data): return True",
  java: "class Main { public static void main(String[] args) {} }",
  go: "package main\nfunc main() { print(42) }",
  json: '{"id":true,"value":22}',
  css: "body { color: #ffffff; }",
  html: '<meta charset="utf-8">',
  markdown: "# Store **data**",
  other: "\tkeep & <markup> as written",
};
for (const [key, text] of Object.entries(cases)) {
  it("preserves exact source and whitespace in " + key, () => {
    const lines = ["", ...text.split("\n"), "\t   ", ""];
    const parts = colorRows(lines, key as LanguageId);
    expect(parts.map((row) => row.map((p) => p.text).join(""))).toEqual(lines);
    expect(parts.flat().some((p) => p.kind !== "plain")).toBe(key !== "other");
  });
}
it("keeps comment context at the page boundary and resumes TypeScript", () => {
  const lines = [...Array(79).fill(""), "/*", "export const a = 'test';", "*/", "const id = 8;"];
  const rows = colorRows(lines, "typescript", 80);
  expect(rows[0]).toEqual([{ text: lines[80], kind: "comment" }]);
  expect(rows[2].map((p) => p.kind)).toEqual(expect.arrayContaining(["keyword", "name", "number"]));
});
it("distinguishes HTML attributes, markup, values and embedded scripts", () => {
  const parts = colorRows(['<div id="root"><script>const x = 3;</script></div>'], "html")[0];
  expect(parts.map((p) => p.kind)).toEqual(
    expect.arrayContaining(["property", "literal", "tag", "keyword", "number"]),
  );
});
it("caps pathological spans and preserves text with long lines and exhausted budgets", () => {
  const lines = ["a".repeat(9999), ...Array(79).fill("let x=1;".repeat(640))];
  const rows = colorRows(lines, "javascript");
  expect(rows.every((row) => row.length <= 146)).toBe(true);
  expect(rows.map((row) => row.map((p) => p.text).join(""))).toEqual(lines);
});
