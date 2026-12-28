import { it, expect } from "vitest";
import { project } from "./project";
import { javascriptIndex } from "../../core/technologies/javascript/workspaces";
import { npmEntries } from "../../core/technologies/javascript/manifests";
it("resolves declarations in nearest scope after workspace and compiler aliases", async () => {
  const files = {
    "package.json":
      '{"dependencies":{"http":"npm:axios@^1.8.0","legacy":"npm:@reduxjs/toolkit@^2"}}',
    "a/package.json":
      '{\n "devDependencies":{"vitest":"^3"},\n "peerDependencies":{"react":"^18"},\n "optionalDependencies":{"zod":"3"}, "dependencies":{"vue":"workspace:*"}}',
    "b/package.json": '{"dependencies":{"http":"npm:lodash@4","react":"19"}}',
    "a/src/index.ts":
      "import 'http';import 'react';import 'vue';import 'legacy/query';import 'pinia';",
    "a/tsconfig.json": '{"compilerOptions":{"baseUrl":".","paths":{"react":["./local.ts"]}}}',
    "a/local.ts": "export const m=1",
    "lib/package.json": '{"name":"pinia","main":"index.js"}',
    "lib/index.js": "module.exports={}",
    "b/app.js": "import 'http';import 'react'",
  };
  const g = await project(files);
  const i = javascriptIndex(files, g.unresolvedImports, new Set(["pinia"]), []);
  expect(i.scopeFor("a/src/index.ts")).toBe("a");
  expect(i.resolve("a/src/index.ts", "react")).toBeUndefined();
  expect(i.resolve("a/src/index.ts", "pinia")).toBeUndefined();
  expect(i.resolve("a/src/index.ts", "vue")).toBeUndefined();
  expect(i.resolve("a/src/index.ts", "http")?.module).toBe("axios");
  expect(i.resolve("a/src/index.ts", "legacy/query")?.module).toBe("@reduxjs/toolkit/query");
  expect(i.resolve("b/app.js", "http")?.module).toBe("lodash");
  expect(i.evidence.get("a/package.json")?.map((r) => [r.name, r.rule, r.line])).toEqual([
    ["vitest", "development", 2],
    ["zod", "optional", 4],
    ["react", "peer", 3],
  ]);
});
it("reads lock inventory separately and drops private URL details", () => {
  for (const [name, value] of Object.entries({
    "package-lock.json":
      '{"packages":{"":{"name":"web"},"node_modules/axios":{"version":"1.2.0"}}}',
    "npm-shrinkwrap.json": '{"dependencies":{"axios":{"version":"1.2.0"}}}',
    "yarn.lock": '"axios@^1":\n  version "1.2.0"',
    "pnpm-lock.yaml": "packages:\n  axios@1.2.0:\n    resolution: {}",
  })) {
    expect(npmEntries(name, value)).toMatchObject([
      { name: "axios", rule: "locked", version: "1.2.0" },
    ]);
  }
  const data = npmEntries(
    "package.json",
    '{"name":"jest","scripts":{"build":"react"},"dependencies":{"vue":"https://example.invalid/private"}}',
  );
  expect(data).toHaveLength(1);
  expect(JSON.stringify(data)).not.toContain("private");
});
