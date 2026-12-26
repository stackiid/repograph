import { it, expect } from "vitest";
import { project } from "../languages/project";
import { generateStandaloneSvg } from "../../core/export/svg";
import { svgLimits } from "../../core/export/limits";
it("escapes invalid XML, retains scalable groups and draws cycles with both endpoints", async () => {
  const g = await project({ "src/a.ts": "import './b'", "src/b.ts": "import './a'" });
  const output = generateStandaloneSvg("A<&>\u0000\uD800\"'", g.nodes, g.edges, "directory");
  expect(output).toContain("A&lt;&amp;&gt;  &quot;&apos;");
  expect(output).not.toMatch(/[\u0000\ud800]|NaN|Infinity|<script/);
  expect(output.match(/marker-end="url\(#cycle\)"/g)).toHaveLength(2);
  expect(output).toContain('viewBox="0 0 1280 800"');
  expect(output).toContain("stroke-dasharray");
});
it("handles empty selection and enforces bounds before layout", async () => {
  const g = await project({ "a.ts": "import './b'", "b.ts": "" });
  expect(generateStandaloneSvg("", [], [], "tree")).toContain("Empty graph");
  expect(() =>
    generateStandaloneSvg("", Array(svgLimits.files + 1).fill(g.nodes[0]), [], "radial"),
  ).toThrow(/limit/);
  expect(() =>
    generateStandaloneSvg("", g.nodes, Array(svgLimits.edges + 1).fill(g.edges[0]), "tree"),
  ).toThrow(/limit/);
  expect(() => generateStandaloneSvg("", g.nodes.slice(0, 1), g.edges, "tree")).toThrow(/endpoint/);
  const files = Array.from({ length: svgLimits.files }, (_, i) => ({
    ...g.nodes[0],
    id: "f" + i,
    path: "f" + i,
  }));
  const out = generateStandaloneSvg("Large", files, [], "circular");
  expect(out.match(/<g transform=/g)).toHaveLength(svgLimits.files);
  expect(out).not.toMatch(/NaN|Infinity/);
});
