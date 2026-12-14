import { it, expect } from "vitest";
import { project } from "./project";
it("extracts scoped Python declarations, aliases and cycles without comments or string matches", async () => {
  const graph = await project({
    "src/pkg/__init__.py": "",
    "src/pkg/a.py":
      "from . import b as mod, c\nclass Task:\n    async def run(self, value: int):\n        return mod.work(value)\n# import absent\ntext = 'importlib.import_module(name)'",
    "src/pkg/b.py": "from pkg.a import Task\ndef work(value): return value",
    "src/pkg/c.py": "pass",
  });
  expect(graph.cycles).toHaveLength(1);
  expect(graph.edges.map((e) => e.target).sort()).toEqual([
    "src/pkg/a.py",
    "src/pkg/b.py",
    "src/pkg/c.py",
  ]);
  expect(graph.nodes.find((f) => f.name === "a.py")?.symbols).toContainEqual(
    expect.objectContaining({
      kind: "method",
      name: "run",
      scope: "Task",
      line: 3,
      async: true,
      parameters: ["self", "value"],
    }),
  );
  expect(graph.unresolvedImports).toHaveLength(0);
});
it("separates unsupported runtime imports, missing relatives, wildcards and grammar errors", async () => {
  const g = await project({
    "pkg/a.py":
      "import importlib\nfrom .missing import x\nfrom os import *\nimportlib.import_module(module)\nimportlib.import_module('pkg.util')",
    "pkg/util.py": "pass",
    "pkg/bad.py": "def broken(:\n return 4",
  });
  expect(g.summary.parseErrorCount).toBe(1);
  expect(g.unresolvedImports.map((x) => x.reason)).toEqual(
    expect.arrayContaining(["dynamic-expression", "missing-local-target", "external-package"]),
  );
  expect(g.diagnostics.some((d) => d.message.includes("Wildcard"))).toBe(true);
  expect(g.edges[0].target).toBe("pkg/util.py");
});
it("refuses ambiguous package roots and keeps imports inside repository boundaries", async () => {
  const g = await project({
    "pkg/a.py": "from ..other import x\nimport dupe",
    "dupe.py": "",
    "src/dupe.py": "",
    "other.py": "",
  });
  expect(g.edges).toHaveLength(0);
  expect(g.unresolvedImports.map((i) => i.reason)).toEqual([
    "missing-local-target",
    "ambiguous-target",
  ]);
});

it("does not create fake bindings for docstrings, comments or callback parameters", async () => {
  const g = await project({
    "pkg/handler.py":
      'from .service import load\nclass Handler:\n    def call(self, load): return load(5)\n    def example(self):\n        """load(42)"""\n        return getattr(self, \'fn\')()',
    "pkg/service.py": "def load(item): return item",
  });
  expect(g.edges[0].evidence.map((r) => r.kind)).toEqual(["import"]);
  expect(
    g.references?.filter((r) => r.kind === "call" && r.name === "load").map((r) => r.confidence),
  ).toEqual(["unresolved"]);
  expect(g.references?.some((r) => r.confidence === "unsupported")).toBe(true);
});

it("tracks parenthesized imports through package re-exports and decorated functions", async () => {
  const g = await project({
    "pkg/__init__.py": "from .utils import run",
    "pkg/utils.py": "@logged\ndef run(x): return x",
    "entry.py": "from pkg import (\n run as go,\n)\ngo(2)\n__import__('pkg.utils')",
  });
  expect(g.summary.parseErrorCount).toBe(0);
  const def = g.nodes.find((n) => n.id === "pkg/utils.py")?.symbols[0];
  expect(def?.decorated).toBe(true);
  expect(g.references).toContainEqual(
    expect.objectContaining({
      kind: "call",
      name: "go",
      targetId: def?.id,
      confidence: "inferred",
    }),
  );
  expect(g.edges.some((e) => e.source === "entry.py" && e.target === "pkg/utils.py")).toBe(true);
});
