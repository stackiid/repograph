import { it, expect, vi, afterEach } from "vitest";
import { fetchPublicGitHubArchive } from "../core/archive/githubFetcher";
import { buildDemoRepositoryZip, DEMO_REPOSITORIES } from "../core/demo/sampleProjects";
import { analyzeExtractedFiles, analyzeZipProject } from "../core/analysis/analyzeProject";
import { generateStandaloneSvg } from "../core/export/svg";
import { generateEdgesCsv } from "../core/export/csv";
import { generateArchitectureMarkdownReport } from "../core/export/markdown";
import { groupFiles } from "../core/graph/groupFiles";
import { loadPreferences } from "../features/settings/preferences";
afterEach(() => vi.unstubAllGlobals());
const remote = { owner: "example", repo: "demo" };
const meta = { sourceKind: "github-archive" as const, sourceOriginLabel: "test", name: "demo" };
const mockPublic = (response: Response) => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ default_branch: "main", size: 1 }))
    .mockResolvedValueOnce(Response.json({ tree: [{ path: "a.ts", type: "blob" }] }))
    .mockResolvedValueOnce(response);
  vi.stubGlobal("fetch", fetcher);
  return fetcher;
};
it("processes public content through the same ZIP checks", async () => {
  const fetcher = mockPublic(new Response("export const value = 1"));
  const result = await fetchPublicGitHubArchive(remote, 1024 * 1024);
  expect(fetcher).toHaveBeenCalledTimes(3);
  expect(result.ok).toBe(true);
  if (result.ok)
    expect((await analyzeZipProject(result.zipBytes, meta)).nodes[0].path).toBe("a.ts");
});
it("never accepts a partial public download after a failed raw file", async () => {
  const fetcher = mockPublic(new Response("", { status: 404 }));
  expect((await fetchPublicGitHubArchive(remote, 1024 * 1024)).ok).toBe(false);
  expect(fetcher).toHaveBeenCalledTimes(3);
});
it("bounds streamed response bytes even when metadata underestimates them", async () => {
  mockPublic(new Response("x".repeat(2049)));
  const result = await fetchPublicGitHubArchive(remote, 2048);
  expect(result.ok).toBe(false);
  if (!result.ok) expect(result.failure.detail).toMatch(/byte limit/);
});
it("rethrows fetch cancellation and offers a direct link after rate limiting", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockRejectedValueOnce(new DOMException("cancelled", "AbortError"))
      .mockResolvedValueOnce(new Response(null, { status: 429 })),
  );
  await expect(fetchPublicGitHubArchive(remote, 1024)).rejects.toMatchObject({
    name: "AbortError",
  });
  expect(await fetchPublicGitHubArchive(remote, 1024)).toMatchObject({
    ok: false,
    failure: { directZipDownloadUrl: "https://github.com/example/demo/archive/HEAD.zip" },
  });
});
it.each(DEMO_REPOSITORIES)("isolates the $name demo and excludes build products", async (spec) => {
  const { zipBlob } = await buildDemoRepositoryZip(spec.id);
  const graph = await analyzeZipProject(zipBlob, {
    ...meta,
    name: spec.name,
    isDemo: true,
    sourceKind: "demo-fixture",
  });
  expect(graph.isDemo).toBe(true);
  expect(graph.nodes.map((n) => n.path).sort()).toEqual(Object.keys(spec.files).sort());
  expect(graph.excludedEntries.length).toBeGreaterThanOrEqual(2);
});
it("rejects unsafe direct inventory paths and invalid limits", async () => {
  const input = { ...meta, isDemo: false, files: [{ path: "../a.ts", content: "", sizeBytes: 0 }] };
  await expect(analyzeExtractedFiles(input)).rejects.toMatchObject({ stage: "inventory" });
  await expect(
    analyzeExtractedFiles({ ...input, files: [], options: { maxArchiveBytes: NaN } }),
  ).rejects.toMatchObject({ stage: "inventory" });
});
it("keeps derived folders stable and treats exported text as data", async () => {
  const graph = await analyzeExtractedFiles({
    ...meta,
    isDemo: false,
    name: "<unsafe> [link](test)",
    files: [
      { path: "src/entry.js", content: "import './lib';", sizeBytes: 15 },
      { path: "src/lib.js", content: "", sizeBytes: 0 },
    ],
  });
  expect(groupFiles(graph, "state:confirmed")[0].id).toBe(groupFiles(graph, "")[0].id);
  expect(groupFiles(graph, "state:unsupported")).toHaveLength(0);
  expect(generateStandaloneSvg(graph.name, graph.nodes, graph.edges, "directory")).toContain(
    "&lt;unsafe&gt;",
  );
  const markdown = generateArchitectureMarkdownReport(graph);
  expect(markdown).not.toContain("<unsafe>");
  expect(markdown).not.toContain("[link](");
  for (const source of ["=bad", "+bad", "-bad", "@bad", "  =bad", "\tbad"])
    expect(generateEdgesCsv([{ ...graph.edges[0], source }])).toContain("'" + source);
});
it("falls back to local-only mode if stored preferences cannot be decoded", () => {
  vi.stubGlobal("localStorage", { getItem: () => "{invalid" });
  expect(loadPreferences()).toMatchObject({ warning: expect.any(String), localOnlyMode: true });
});
