import JSZip from "jszip";
import { it, expect } from "vitest";
import fixtures from "./javascriptTechnologies.json";
import { javascript } from "../../core/technologies/registry";
import { rulesForTech } from "../../core/contracts/technologies";
import { analyzeZipProject } from "../../core/analysis/analyzeProject";
import { ParserSession } from "../../core/analysis/incremental/parserSession";
import { updateGraph } from "../../core/analysis/incremental/update";
import { inventory } from "../../core/technologies/inventory";
import { project } from "./project";
import { readSnapshot, serializeProjectSnapshot } from "../../core/export/snapshot";

function manifest(items: typeof fixtures) {
  return JSON.stringify(
    { dependencies: Object.fromEntries(items.map((t) => [t.dependency, "^1.0.0"])) },
    null,
    2,
  );
}
const all = {
  "web/package.json": manifest(fixtures),
  ...Object.fromEntries(fixtures.map((t) => ["web/" + t.file, t.source])),
};
for (const t of fixtures)
  it("isolates " + t.id + " in an actual ZIP, source, declaration and decoys", async () => {
    const archive = new JSZip().file(t.file, t.source).file("package.json", manifest([t]));
    const g = await analyzeZipProject(
      await archive.generateAsync({ type: "uint8array", compression: "DEFLATE" }),
      { sourceKind: "zip-upload", sourceOriginLabel: "Local", name: t.id },
    );
    expect(g.nodes).toHaveLength(2);
    expect(g.summary.parseErrorCount).toBe(0);
    const facts = g.nodes.find((n) => n.path === t.file)!.technologies ?? [];
    expect(facts.every((x) => x.id === t.id && x.scope === "")).toBe(true);
    expect(facts.some((x) => x.line === 1 && rulesForTech[x.rule] === "imported")).toBe(true);
    expect(
      facts.some((x) => x.line === 2 && rulesForTech[x.rule] === "usage"),
      JSON.stringify(facts),
    ).toBe(true);
    const declared = g.nodes.find((n) => n.path === "package.json")!.technologies!;
    expect(declared).toHaveLength(1);
    expect(declared[0]).toMatchObject({ id: t.id, rule: "manifest", version: "^1.0.0", line: 3 });
    const single = await project({ [t.file]: t.source });
    expect(single.nodes[0].technologies).toEqual(facts);
    const bad = await project({
      "notes.js":
        "// " +
        t.source.replace(/\n/g, "\n// ") +
        "\nconst note=" +
        JSON.stringify(t.source) +
        "\nimport '" +
        t.dependency +
        "-decoy'",
      "package.json": JSON.stringify({ scripts: { dev: t.dependency }, name: "tutorial" }),
    });
    expect(inventory(bad.nodes)).toEqual([]);
  });
it("matches exactly 50 source files and all declarations in either order", async () => {
  expect(fixtures.map((t) => t.id)).toEqual(javascript.map((t) => t.id));
  for (const files of [all, Object.fromEntries(Object.entries(all).reverse())]) {
    const g = await project(files);
    expect(g.nodes).toHaveLength(51);
    expect(g.edges).toHaveLength(0);
    expect(inventory(g.nodes)).toHaveLength(50);
    for (const t of fixtures) {
      const node = g.nodes.find((n) => n.path === "web/" + t.file)!;
      expect(new Set(node.technologies?.map((x) => x.id))).toEqual(new Set([t.id]));
    }
    const snapshot = readSnapshot(serializeProjectSnapshot(g)).graph;
    expect(snapshot.sourceContents).toEqual({});
    expect(snapshot.nodes.map((n) => n.technologies)).toEqual(g.nodes.map((n) => n.technologies));
  }
});
it("separates Python, typed client and per-service overrides without invented links", async () => {
  const g = await project({
    "api/requirements.txt": "fastapi\nrequests",
    "api/main.py": "from fastapi import FastAPI\napp=FastAPI()",
    "client/package.json": '{"dependencies":{"axios":"1.3.0","state":"npm:zustand@4"}}',
    "client/main.ts":
      "import http from 'axios'; http.get('/');import {create} from 'state';create(()=>({}))",
    "admin/package.json": '{"dependencies":{"axios":"0.27.2"}}',
    "admin/main.ts": "import axios from 'axios';axios.get('/')",
    "admin/package-lock.json": '{"packages":{"node_modules/jest":{"version":"30"}}}',
  });
  expect(g.edges).toHaveLength(0);
  expect(
    inventory(g.nodes).map((row) => [
      row.profile.id,
      row.scope,
      [...row.versions].join(),
      [...row.files].sort().join(),
    ]),
  ).toEqual([
    ["axios", "admin", "0.27.2", "admin/main.ts,admin/package.json"],
    ["axios", "client", "1.3.0", "client/main.ts,client/package.json"],
    ["fastapi", "api", "", "api/main.py,api/requirements.txt"],
    ["jest", "admin", "30", "admin/package-lock.json"],
    ["requests", "api", "", "api/requirements.txt"],
    ["zustand", "client", "4", "client/main.ts,client/package.json"],
  ]);
});
it("matches clean results after module moves, alias changes and scope deletion", async () => {
  const parserSession = new ParserSession();
  const orig = {
    "app/main.ts": "import http from 'http-lib';http.get('/')",
    "package.json": '{"dependencies":{"http-lib":"npm:axios@1"}}',
  };
  const g = await project(orig, { parserSession });
  const revisions: Record<string, string>[] = [
    { ...orig, "package.json": '{"dependencies":{"http-lib":"npm:axios@2"}}' },
    { ...orig, "app/package.json": '{"dependencies":{"http-lib":"npm:lodash@4"}}' },
    { ...orig, "app/main.ts": "import {map as work} from 'lodash';work([])" },
    { "other/new.js": "import 'jquery'" },
    orig,
    { "app/main.ts": "export const noUsage=1" },
  ];
  for (const r of revisions) {
    const next = updateGraph(g, await project(r, { parserSession }));
    expect(next.nodes).toEqual((await project(r)).nodes);
  }
});
it("shows type references, side effects and re-exports without promoting them to use", async () => {
  const g = await project({
    "index.ts":
      "import type {Store} from 'redux';export {Router} from 'express';import 'rxjs'; import('lodash');",
  });
  const f = g.nodes[0].technologies ?? [];
  expect(f.map((x) => x.rule)).toEqual(["type", "reexport", "import", "dynamic"]);
  expect(f.every((t) => rulesForTech[t.rule] === "imported")).toBe(true);
});
