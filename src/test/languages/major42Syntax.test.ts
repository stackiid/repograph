import { it, expect } from "vitest";
import { project } from "./project";
import { babelJsTsAdapter } from "../../core/parsers/babelJsTsAdapter";

it("collects ESM, CommonJS, type-only, re-export and literal dynamic origins", () => {
  const parsed = babelJsTsAdapter.parseFile(
    "main.tsx",
    [
      'import type { Express } from "express"',
      'import { useState as state } from "react"',
      'import * as http from "axios"',
      'export {default as lib} from "lodash"',
      'const {test:spec}=require("vitest")',
      'const db = await import("mongoose")',
      'state(1);http.get("/");spec("test",()=>{});db.model("Order")',
      'const {Button}=require("@mui/material"); const el=<Button/>',
      'function example(http:any){http.get("/no")}',
      'http = other; http.get("/no")',
      "const v=import(variable)",
      'function custom(require:Function){require("jquery")}',
      'const text="import express"; // require("zod")',
    ].join("\n"),
    "tsx",
  );
  const facts = parsed.javascriptSignals ?? [];
  expect(facts.map((x) => [x.module, x.rule, x.line])).toEqual(
    expect.arrayContaining([
      ["express", "type", 1],
      ["react", "alias", 2],
      ["axios", "alias", 3],
      ["lodash", "reexport", 4],
      ["vitest", "require", 5],
      ["mongoose", "dynamic", 6],
      ["@mui/material", "component", 8],
    ]),
  );
  expect(facts.filter((f) => f.rule === "call").map((f) => f.api)).toEqual([
    "useState",
    "get",
    "test",
    "model",
  ]);
  expect(facts.filter((f) => f.line > 8)).toEqual([]);
});
it("retains original container line offsets for script-to-file links", async () => {
  const g = await project({
    "a.vue":
      '<template>not code</template>\r\n<script setup lang="ts">\r\nimport {x} from "./lib"\r\nconst y:number=x\r\n</script>',
    "b.svelte": '<!-- <script>import "./no"</script> -->\n<script>\nimport "./lib"\n</script>',
    "c.astro": '---\nimport "./lib"\n---\n<section/>',
    "lib.ts": "export const x=1",
  });
  expect(g.edges.map((e) => [e.source, e.target, e.evidence[0].line])).toEqual([
    ["a.vue", "lib.ts", 3],
    ["b.svelte", "lib.ts", 3],
    ["c.astro", "lib.ts", 2],
  ]);
  expect(g.summary.parseErrorCount).toBe(0);
});
