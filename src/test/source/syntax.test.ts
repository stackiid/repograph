import { it, expect } from "vitest";
import { colorRows } from "../../features/source-viewer/syntax";
import type { LanguageId } from "../../core/contracts/types";

const cases: Record<LanguageId, string> = {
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
