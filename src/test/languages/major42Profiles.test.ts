import { expect, it } from "vitest";
import { javascript, byModule, byDistribution } from "../../core/technologies/registry";
import { jsProduct } from "../../core/technologies/javascript/profiles";
import { project } from "./project";
import { inventory } from "../../core/technologies/inventory";
import { validateGraph } from "../../core/contracts/validateGraph";
it("resolves 25 frameworks and 25 libraries without cross-ecosystem matches", () => {
  expect(javascript).toHaveLength(50);
  expect(javascript.filter((x) => x.kind === "framework")).toHaveLength(25);
  for (const p of javascript) {
    for (const m of p.modules) expect(jsProduct(m)).toBe(p.id);
    for (const d of p.distributions) expect(jsProduct(d, true)).toBe(p.id);
  }
  for (const n of ["react", "express", "vue", "next"])
    expect(byModule.get(n) ?? byDistribution.get(n)).toBeUndefined();
  for (const mod of [
    "reactive",
    "next-auth",
    "motion",
    "playwright",
    "angular-core",
    "@angular/core-extra",
    "reduxish",
    "@mui/icons-material",
  ])
    expect(jsProduct(mod)).toBeUndefined();
  expect(jsProduct("angular")).toBe("angularjs");
  expect(jsProduct("@angular/core")).toBe("angular");
});
it("keeps package version, origin, usage and client roles separate", async () => {
  const g = await project({
    "web/package.json":
      '{"dependencies":{"transport":"npm:socket.io-client@^4","@reduxjs/toolkit":"2"}}',
    "web/file.ts":
      'import {io as connect} from "transport";import {configureStore} from "@reduxjs/toolkit"; const socket=connect(); socket.on("test",()=>{});configureStore({})',
    "api/file.ts": 'import {Server} from "socket.io";const socket=new Server()',
  });
  expect(
    inventory(g.nodes)
      .map((x) => x.profile.id)
      .sort(),
  ).toEqual(["redux-toolkit", "socket-io", "socket-io"]);
  const facts = g.nodes.flatMap((n) => n.technologies ?? []);
  expect(facts).toContainEqual(
    expect.objectContaining({
      id: "socket-io",
      side: "client",
      rule: "call",
      scope: "web",
      alias: "transport",
    }),
  );
  expect(facts).toContainEqual(
    expect.objectContaining({ id: "socket-io", side: "server", rule: "construct", scope: "" }),
  );
  expect(() => validateGraph({ ...g, technologyVersion: 1 })).toThrow();
  expect(() => validateGraph({ ...g, schemaVersion: "1.3.0" })).toThrow();
});
it("keeps unsupported runner and route guesses out of the inventory", async () => {
  const g = await project({
    "pages/about.tsx": "export default function Page(){return <p/>}",
    "test.js": "describe('t',()=>{});test('jest',()=>{})",
    "docs.md": "import React from 'react'",
    "thing.py": "import react\nimport express",
  });
  expect(inventory(g.nodes)).toHaveLength(0);
  const router = await project({
    "package.json": '{"dependencies":{"next":"14"}}',
    "pages/file.tsx": "export default function Home(){return null}",
  });
  expect(router.nodes.find((n) => n.path.endsWith("tsx"))?.technologies?.[0].rule).toBe(
    "fileRoute",
  );
});
