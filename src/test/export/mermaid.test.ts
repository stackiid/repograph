import { it, expect } from "vitest";
import { project } from "../languages/project";
import { directions, generateMermaidFlowchart, mermaidDocument } from "../../core/export/mermaid";
it("retains duplicate labels and cycles with stable IDs and a closed direction set", async () => {
  const g = await project({ "a.ts": "import './b'", "b.ts": "import './a'" });
  const files = g.nodes.map((f) => ({ ...f, path: "end" }));
  for (const d of directions) {
    const content = generateMermaidFlowchart(files, g.edges, 120, d);
    expect(content).toMatch(new RegExp("^flowchart " + d));
    expect(content).toBe(
      mermaidDocument(files.slice().reverse(), g.edges.slice().reverse(), d).text,
    );
    expect(new Set([...content.matchAll(/(F\w+)\["end"\]/g)].map((m) => m[1])).size).toBe(2);
    expect(content.match(/-->/g)).toHaveLength(2);
  }
  expect(() => mermaidDocument(files, [], "LR\nclick" as "LR")).toThrow();
});
it("keeps hostile labels out of syntax, reports clipped labels, nodes and missing links", async () => {
  const g = await project({ "a.ts": "import './b'", "b.ts": "" });
  const bad = '"]\nclick F href "x" %%{<img> #quot; |' + "長".repeat(200);
  const data = mermaidDocument(
    g.nodes.map((f) => ({ ...f, path: bad })),
    g.edges,
    "LR",
    1,
  );
  expect(data.text).not.toMatch(/\nclick|<img>|#quot;|%%\{/);
  expect(data.notice).toContain("Omitted 1 files and 1 links. Shortened 1");
  const dense = mermaidDocument(g.nodes, Array(401).fill(g.edges[0]));
  expect(dense.links).toBe(320);
  expect(dense.text.length).toBeLessThan(48000);
});
