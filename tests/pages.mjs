import { readFileSync, readdirSync, lstatSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { gzipSync } from "node:zlib";
import { assets, identity, publicBase } from "../site/settings.mjs";
const pages = [
  "index.html",
  "404.html",
  ...["about", "contact", "coverage", "guide", "how-it-works", "permissions", "privacy", "story", "terms"].map(
    (k) => k + "/index.html",
  ),
];
const expected = [
  ...pages,
  ...Object.keys(assets),
  "import/index.html",
  "robots.txt",
  "sitemap.xml",
  "repograph-sw.js",
].sort();
const at = (name) => readFileSync("dist/" + name, "utf8");
const hash = (name) =>
  createHash("sha256")
    .update(readFileSync("dist/" + name))
    .digest("hex");
const files = readdirSync("dist", { recursive: true })
  .map((f) => f.replaceAll("\\", "/"))
  .filter((name) => !lstatSync("dist/" + name).isDirectory())
  .sort();
assert.deepEqual(files, [...expected, "build-manifest.json"].sort());
for (const name of files) assert(lstatSync("dist/" + name).isFile());
const inventory = JSON.parse(at("build-manifest.json"));
assert.equal(publicBase(""), "https://stackiid.github.io/repograph/");
assert.equal(inventory.base, identity.base);
for (const input of ["http://a.test", "https://a.test/?q=1", "https://me@a.test", "https://a.test/#f", 'https://a.test/"><img>'])
  assert.throws(() => publicBase(input));
assert.equal(publicBase("https://a.test/r"), "https://a.test/r/");
const hosting = JSON.parse(readFileSync("vercel.json", "utf8"));
assert.equal(hosting.outputDirectory, "dist");
assert.equal(hosting.buildCommand, "npm run build");
assert(!hosting.rewrites && hosting.trailingSlash);
assert(hosting.headers.some(h=>h.source==="/repograph-sw.js"));
assert.deepEqual(inventory.files, Object.fromEntries(expected.map((name) => [name, hash(name)])));
for (const [name, path] of Object.entries(assets)) {
  const original = readFileSync(path);
  const expected = name === "notices/fontawesome.txt"
    ? Buffer.from(original.toString("utf8").replaceAll("\u2014", "-"))
    : original;
  assert(readFileSync("dist/" + name).equals(expected), name);
}
for (const name of files.filter((file) => !/\.(woff2|ico|png)$/.test(file))) {
  assert(!/\u2014|&(?:mdash|#8212|#x2014);/i.test(at(name)), "Unexpected dash in " + name);
}
for (const page of pages) {
  const source = at(page);
  for (const phrase of [
    "<title>",
    'name="description"',
    'property="og:title"',
    'property="og:image"',
    'rel="icon"',
  ])
    assert(source.includes(phrase), page + " " + phrase);
  assert(
    !/indexedDB\.\w|react-flow|<script[^>]+\ssrc=|api.github.com/i.test(source),
    page,
  );
  if(page==="contact/index.html"){
    assert.equal(identity.contactEndpoint,"https://formspree.io/f/xnpvdnrj");
    assert(source.includes(`connect-src ${identity.contactEndpoint}; form-action 'none'`));
    assert(source.includes(`action="${identity.contactEndpoint}"`));
    assert.equal(source.split(identity.contactEndpoint).length,3);
    assert(!/formspree/i.test(source.replaceAll(identity.contactEndpoint,"")));
    assert(source.includes("Send message") && !/name="outcome"/i.test(source));
  }else{
    assert(!/formspree/i.test(source));
    assert(source.includes("connect-src 'none'; form-action 'none'"));
  }
  assert(!/local preview|test message|test a delivery response|review form simulates|draft for review|for a real request/i.test(source),page);
  assert(Buffer.byteLength(source) < 250000);
  const scripts = [...source.matchAll(/<script>(.*?)<\/script>/gs)].map(([, s]) => s).join("\n");
  assert(scripts.length > 0 && gzipSync(scripts).length <= 100000);
  assert(gzipSync(source).length <= 500000);
}
assert(at("robots.txt").includes(inventory.base + "sitemap.xml"));
assert(!/import|review|contact|terms|privacy|permissions|404/.test(at("sitemap.xml")));
const html = at("import/index.html");
assert(!/formspree|xnpvdnrj/i.test(html));
for (const name of ["@xyflow/react", "@xyflow/system"]) {
  assert(
    html.includes(
      name +
        "\n" +
        readFileSync("node_modules/" + name + "/LICENSE", "utf8")
          .replaceAll("&", "&amp;")
          .replaceAll("<", "&lt;"),
    ),
  );
}
const boot = html.indexOf('id="rg-wait"');
assert(boot > 0 && boot < 8192 && boot < html.indexOf('<script type="module"'));
assert(!at("index.html").includes("account_tree"));
assert(at("index.html").includes("Before you change the navigation"));
assert.equal((at("index.html").match(/<summary>/g) ?? []).length, 5);
assert(/name="repograph-entry" content="import"/.test(html));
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
  readFileSync("src/features/offline/shell.js", "utf8")
    .replace("__REPOGRAPH_SHA256__", hash("index.html"))
    .replace("__REPOGRAPH_APP_SHA256__", digest),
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
  "REPOGRAPH_PUBLIC_RELEASE",
  "github.ref == 'refs/heads/main'",
])
  assert(workflow.includes(required), required);
console.log("PASS Pages inventory, application, scoped worker digest and workflow scripts", digest);
