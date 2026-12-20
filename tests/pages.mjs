import { readFileSync, readdirSync, lstatSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const files = readdirSync("dist").sort();
assert.deepEqual(files, ["index.html", "repograph-sw.js"]);
for (const name of files) assert(lstatSync("dist/" + name).isFile());
const html = readFileSync("dist/index.html", "utf8");
assert(
  html.includes(
    'href="data:image/svg+xml;base64,' +
      readFileSync("src/shared/brand/assets/favicon.svg").toString("base64") +
      '"',
  ),
);
assert.equal((html.match(/data:font\/woff2;base64,/g) ?? []).length, 2);
for (const phrase of [
  "Inter Project Authors",
  "JetBrains Mono Project Authors",
  "SIL OPEN FONT LICENSE",
])
  assert(html.includes(phrase), phrase);
const digest = createHash("sha256").update(html).digest("hex");
const worker = readFileSync("dist/repograph-sw.js", "utf8");
assert.equal(
  worker,
  readFileSync("src/features/offline/shell.js", "utf8").replace("__REPOGRAPH_SHA256__", digest),
);
assert(
  html.includes('id="root"') && html.includes("RepoGraph") && html.includes("repograph-sw.js"),
);
assert(
  !/<(?:script|link)\b[^>]*(?:src|href)=["'](?:https?:|\/)/i.test(
    html.slice(0, html.indexOf('<script type="module"')),
  ),
);
assert(!/<script[^>]*\ssrc=["']\/src\//.test(html));
assert(worker.includes('new URL("index.html", scope)'));
const manifest = JSON.parse(readFileSync("package.json", "utf8"));
const workflow = readFileSync(".github/workflows/deploy.yml", "utf8");
for (const [, command] of workflow.matchAll(/npm run ([\w:-]+)/g))
  assert(manifest.scripts[command], command);
for (const required of [
  "npm run ci",
  "npm run benchmark",
  "npm run package:source",
  "RG_READER:",
  "MERMAID_JS:",
  "MARKED_JS:",
  "AXE_JS:",
  "npm run check:dependencies",
  "path: ./dist",
  "github.ref == 'refs/heads/main'",
])
  assert(workflow.includes(required), required);
console.log("PASS Pages static pair, scoped worker digest and workflow scripts", digest);
