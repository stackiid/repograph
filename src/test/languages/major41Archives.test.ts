import { it, expect, vi } from "vitest";
import JSZip from "jszip";
import { samples } from "./samples";
import examples from "./pythonTechnologies.json";
import { analyzeZipProject } from "../../core/analysis/analyzeProject";
import { fetchPublicGitHubArchive } from "../../core/archive/githubFetcher";

const meta = { name: "Fixture", sourceKind: "zip-upload" as const, sourceOriginLabel: "Local" };
async function analyze(files: Record<string, string>) {
  const zip = new JSZip();
  for (const [name, source] of Object.entries(files)) zip.file("suite/" + name, source);
  return analyzeZipProject(
    await zip.generateAsync({ type: "uint8array", compression: "DEFLATE" }),
    meta,
  );
}
it("checks all 70 separate language archives against exact endpoints", async () => {
  for (const [language, entry, code, lib, content, , extra] of samples) {
    const g = await analyze({ [entry]: code, [lib]: content, ...extra });
    expect(g.nodes.filter((n) => n.language === language)).toHaveLength(2);
    expect(g.edges.map((e) => [e.source, e.target])).toEqual([[entry, lib]]);
  }
}, 30000);
it("checks 40 independent ZIPs with project metadata, excludes generated folders", async () => {
  for (const t of examples) {
    const g = await analyze({
      "example.py": t.source,
      "requirements.txt": t.dependency,
      "node_modules/decoy.py": "import numpy\nimport requests",
    });
    expect(g.nodes).toHaveLength(2);
    expect(g.nodes.map((n) => n.technologies?.[0].id)).toEqual([t.id, t.id]);
    expect(g.edges).toHaveLength(0);
  }
}, 30000);
it("detects the same Python use through a simulated public GitHub archive", async () => {
  const t = examples[0];
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ default_branch: "main", size: 1 }))
    .mockResolvedValueOnce(Response.json({ tree: [{ type: "blob", path: "main.py" }] }))
    .mockResolvedValueOnce(new Response(t.source));
  vi.stubGlobal("fetch", fetcher);
  try {
    const r = await fetchPublicGitHubArchive({ owner: "example", repo: "api" }, 1024 * 1024);
    expect(r.ok).toBe(true);
    if (r.ok) {
      const g = await analyzeZipProject(r.zipBytes, { ...meta, sourceKind: "github-archive" });
      expect(g.nodes[0].technologies).toContainEqual(
        expect.objectContaining({ id: "fastapi", line: 3, rule: "decorator" }),
      );
    }
  } finally {
    vi.unstubAllGlobals();
  }
});
