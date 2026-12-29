import { expect, it, vi } from "vitest";
import { project } from "./project";
import examples from "./multiTechnologies.json";
import { multiProfiles, technologies } from "../../core/technologies/registry";
import { fetchPublicGitHubArchive } from "../../core/archive/githubFetcher";
import { analyzeZipProject } from "../../core/analysis/analyzeProject";
import { updateGraph } from "../../core/analysis/incremental/update";
import { ParserSession } from "../../core/analysis/incremental/parserSession";
import { compileSearch } from "../../core/graph/search";
import { validateGraph } from "../../core/contracts/validateGraph";
import { readSnapshot, serializeProjectSnapshot } from "../../core/export/snapshot";
import { inventory } from "../../core/technologies/inventory";

it("keeps package identities across simulated public import, export and Explorer queries", async () => {
  const files = new Map(examples.map((t) => ["apps/" + t.id + "/" + t.file, t.source]));
  const tree = Array.from(files.keys(), (path) => ({ type: "blob", path }));
  const mock = vi.fn(async (url: string) => {
    if (url.includes("/git/trees/")) return Response.json({ tree });
    if (url.includes("api.github.com/")) return Response.json({ default_branch: "main", size: 20 });
    const key = decodeURIComponent(url).split("/main/").pop()!;
    if (!files.has(key)) throw Error("Unexpected file " + key);
    return new Response(files.get(key));
  });
  vi.stubGlobal("fetch", mock);
  try {
    const archive = await fetchPublicGitHubArchive(
      { owner: "example", repo: "polyglot" },
      1024 * 1024,
    );
    if (!archive.ok) throw Error(JSON.stringify(archive));
    const raw = await analyzeZipProject(archive.zipBytes, {
      name: "Languages",
      sourceOriginLabel: "Public",
      sourceKind: "github-archive",
    });
    const map = readSnapshot(serializeProjectSnapshot(raw)).graph;
    expect(Object.keys(map.sourceContents)).toHaveLength(0);
    expect(inventory(map.nodes)).toHaveLength(30);
    expect(map.edges).toHaveLength(0);
    for (const t of examples) {
      const results = map.nodes.filter(
        compileSearch(map, "tech:" + t.id + " evidence:usage").matches,
      );
      expect(
        results.map((n) => n.name),
        t.id,
      ).toEqual([t.file]);
      expect(results[0].path.endsWith(t.id + "/" + t.file)).toBe(true);
    }
  } finally {
    vi.unstubAllGlobals();
  }
});
it("validates technology versions, source coordinates and the ordered final catalog", async () => {
  expect(technologies.filter((t) => t.kind === "framework")).toHaveLength(63);
  expect(multiProfiles.map((p) => p.order)).toEqual(Array.from({ length: 30 }, (_, i) => 91 + i));
  expect(new Set(multiProfiles.map((p) => p.ecosystem)).size).toBe(12);
  const current = await project({ "app.swift": "import SwiftUI\nstruct Content: View {}" });
  expect(() => validateGraph({ ...current, technologyVersion: 2 })).toThrow();
  expect(() => validateGraph({ ...current, schemaVersion: "1.4.0" })).toThrow();
  const t = current.nodes[0].technologies![0];
  for (const change of [
    { id: "dplyr" },
    { line: 4 },
    { column: 9000 },
    { scope: "wrong" },
    { id: "not-a-package" },
  ])
    expect(() =>
      validateGraph({
        ...current,
        nodes: [{ ...current.nodes[0], technologies: [{ ...t, ...change }] }],
      }),
    ).toThrow();
});
it("rebuilds alias and scope evidence when updating, moving, adding and deleting sources", async () => {
  const parserSession = new ParserSession();
  const files = { "srv/src/main.rs": "use lib::task;\n#[lib::main] async fn main() {}" };
  const steps: Record<string, string>[] = [
    { ...files, "srv/Cargo.toml": '[dependencies]\nlib={package="tokio",version="1"}' },
    { ...files, "srv/Cargo.toml": '[dependencies]\nlib={package="tokio",version="1.1"}' },
    { ...files, "srv/Cargo.toml": '[dependencies]\nlib={package="unknown",version="1.1"}' },
    { ...files, "srv/src/Cargo.toml": '[dependencies]\nlib={package="tokio",version="1"}' },
    { ...files, "worker/main.rs": "use axum::Router;\nfn go(){ Router::new(); }" },
    { "worker/moved.rs": "use axum::Router;\nfn go(){ Router::new(); }" },
    { "worker/moved.rs": "fn go(){}" },
  ];
  let g = await project(files, { parserSession });
  for (const step of steps) {
    g = updateGraph(g, await project(step, { parserSession }));
    expect(g.nodes).toEqual((await project(step)).nodes);
  }
  expect(inventory(g.nodes)).toHaveLength(0);
});
