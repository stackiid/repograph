import { it, expect } from "vitest";
import { project } from "./project";
it("links local Go modules, aliases and methods using package declarations", async () => {
  const g = await project({
    "api/go.mod": "module example.org/demo\n",
    "api/main.go":
      'package main\nimport ("fmt"; m "example.org/demo/tool")\nfunc main(){fmt.Println(m.Hi())}',
    "api/tool/api.go":
      'package util\ntype Box struct{}\nfunc (b *Box) Run(a int) int {return a}\nfunc Hi() string {return "hi"}',
  });
  expect(g.nodes[1].language).toBe("go");
  expect(g.edges[0]).toMatchObject({
    source: "api/main.go",
    target: "api/tool/api.go",
    confidence: "inferred",
  });
  expect(g.nodes[2].symbols).toContainEqual(
    expect.objectContaining({ name: "Run", scope: "Box", kind: "method", parameters: ["a"] }),
  );
  expect(g.unresolvedImports.map((i) => i.specifier)).toEqual(["fmt"]);
});
it("keeps ambiguous Go packages, dot imports, missing and erroneous sources explicit", async () => {
  const g = await project({
    "go.mod": "module corp",
    "main.go":
      'package main\nimport ("corp/pkg"; . "corp/shared"; _ "corp/absent")\n// import "fake"',
    "pkg/a.go": "package pkg",
    "pkg/b.go": "package pkg",
    "bad.go": "package bad\nfunc ( {",
  });
  expect(g.edges).toHaveLength(0);
  expect(g.summary.parseErrorCount).toBe(1);
  expect(g.unresolvedImports.map((i) => i.reason)).toEqual([
    "ambiguous-target",
    "unsupported-export",
    "missing-local-target",
  ]);
});

it("uses a declared package name, excludes test files and indexes an exported interface", async () => {
  const g = await project({
    "go.mod": "module example.org/test\n",
    "main.go": 'package main\nimport "example.org/test/helper"\nfunc main(){util.Run()}',
    "helper/code.go": "package util\ntype Task interface { Run() }\nfunc Run(){}",
    "helper/code_test.go": "package util\nfunc TestRun(){}",
  });
  const symbols = g.nodes.find((n) => n.id === "helper/code.go")?.symbols;
  expect(symbols).toContainEqual(
    expect.objectContaining({ kind: "interface", name: "Task", exported: true }),
  );
  expect(g.references).toContainEqual(
    expect.objectContaining({
      kind: "call",
      name: "Run",
      qualifier: "util",
      targetId: symbols?.find((s) => s.name === "Run")?.id,
      confidence: "inferred",
    }),
  );
});
