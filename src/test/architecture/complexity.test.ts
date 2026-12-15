import { it, expect } from "vitest";
import { project } from "../languages/project";
import { functionSizes } from "../../core/architecture/complexity";
import { validateGraph } from "../../core/contracts/validateGraph";
it("counts decisions and maximum control nesting without treating text as syntax", async () => {
  const g = await project({
    "flow.ts":
      "function f(a,b){\n if(a && b){\n for(;;){ if(b)break; }\n } // if switch ?\n return a ? 'if' : 'while';\n}",
  });
  const n = g.nodes[0];
  expect(n.branches).toEqual({ decisions: 5, nesting: 3, lines: [2, 2, 3, 3, 5] });
  expect(functionSizes(n)).toEqual([{ name: "f", line: 1, length: 6 }]);
  expect(() =>
    validateGraph({ ...g, nodes: [{ ...n, branches: { decisions: 1, nesting: 1, lines: [7] } }] }),
  ).toThrow();
});
it("counts non-default switch cases, catch, logical operators and resets function nesting", async () => {
  const g = await project({
    "x.js":
      "if(x){function f(){ try { switch(x){case 0:case 1: break;default: x=y??z} } catch(e){} }}",
  });
  expect(g.nodes[0].branches).toMatchObject({ decisions: 5, nesting: 1 });
});
it("keeps unsupported and failed parsers unavailable, distinguishes zero and measures Python spans", async () => {
  const g = await project({
    "a.py": "def f():\n    return 42",
    "b.ts": "function (",
    "c.js": "const x=1;",
    "d.md": "# text",
  });
  expect(g.nodes.map((n) => n.branches?.decisions)).toEqual([undefined, undefined, 0, undefined]);
  expect(functionSizes(g.nodes[0])[0].length).toBe(2);
});
