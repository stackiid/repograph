// Offline review of the locked dependency surface. Run before installing packages.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const licenses = new Set([
  "MIT",
  "(CC-BY-4.0 AND MIT)",
  "CC-BY-4.0",
  "0BSD",
  "Apache-2.0",
  "ISC",
  "BSD-3-Clause",
  "(MIT OR GPL-3.0-or-later)",
  "MPL-2.0",
  "(MIT AND Zlib)",
]);
const approvedScripts = new Set(["node_modules/esbuild", "node_modules/fsevents"]);
const file = "docs/DEPENDENCIES.md";
const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const raw = readFileSync("package-lock.json", "utf8");
const lock = JSON.parse(raw);
function inventory(manifest, data) {
  assert.equal(data.lockfileVersion, 3);
  const packages = data.packages;
  const direct = new Set();
  for (const group of ["dependencies", "devDependencies"]) {
    assert.deepEqual(packages[""][group], manifest[group], "Manifest and lock disagree");
    for (const [name, version] of Object.entries(manifest[group])) {
      assert.match(version, /^\d+\.\d+\.\d+$/);
      assert.equal(packages["node_modules/" + name].version, version, name);
      direct.add("node_modules/" + name);
    }
  }
  const lines = [];
  for (const path of Object.keys(packages).filter(Boolean).sort()) {
    const row = packages[path];
    const name = path.split("node_modules/").at(-1);
    assert.match(path, /^(?:node_modules\/(?:@[\w.-]+\/)?[\w.-]+\/?)+$/);
    assert(!path.split("/").some((s) => s === ".." || s === "."), path);
    assert.match(row.version, /^\d+\.\d+\.\d+(?:[-+][\w.+-]+)?$/);
    assert(licenses.has(row.license), "Review license for " + path);
    assert(!row.link && !row.hasShrinkwrap, path);
    if (row.inBundle) {
      const parent = "node_modules/@tailwindcss/oxide-wasm32-wasi";
      assert.equal(path, parent + "/node_modules/" + name);
      assert(
        packages[parent].bundleDependencies.includes(name) &&
          row.dev &&
          row.optional &&
          !row.resolved &&
          !row.integrity,
        path,
      );
    } else {
      assert.match(row.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/);
      assert.equal(
        row.resolved,
        "https://registry.npmjs.org/" +
          name +
          "/-/" +
          name.split("/").at(-1) +
          "-" +
          row.version +
          ".tgz",
        path,
      );
    }
    assert.equal(
      Boolean(row.hasInstallScript),
      approvedScripts.has(path),
      "Review lifecycle scripts for " + path,
    );
    const role =
      (row.dev ? "Development" : "Production") +
      (direct.has(path) ? " direct" : " transitive") +
      (row.optional ? ", optional" : "");
    lines.push(
      [
        "| " + path,
        row.version,
        row.license,
        role,
        row.inBundle ? "Parent integrity" : "SHA-512",
        row.hasInstallScript ? "Declared" : "None declared",
      ].join(" | ") + " |",
    );
  }
  return lines;
}
const rows = inventory(pkg, lock);
const digest = createHash("sha256").update(raw.replaceAll("\r\n", "\n")).digest("hex");
const doc = [
  "# Dependency reference",
  "",
  "Use this table to trace an installed package to its exact lock entry. Two entries with the same name can belong to different parents. A platform-specific binary may appear here even when your machine never installs it.",
  "",
  "## Read an entry",
  "",
  "Start with [package.json](../package.json) for direct pins and [package-lock.json](../package-lock.json) for the complete resolution. Run `npm ls --all` to inspect your installed tree. License expressions come from package declarations. A listed package may be used only to build or test the site.",
  "",
  "Run `npm run check:dependencies` before installation. It checks origins, version pins, integrity fields, allowed install scripts and bundled entries offline. For an approved change follow [the review procedure](THIRD_PARTY_NOTICES.md#reviewing-changes). An integrity match does not establish that a dependency is safe.",
  "",
  "## Locked packages",
  "",
  "Normalized lock SHA-256 is " + digest + ".",
  "",
  "| Lock entry | Version | License | Scope | Integrity | Install script |",
  "|---|---|---|---|---|---|",
  ...rows,
  "",
].join("\n");
if (process.argv.includes("--write")) writeFileSync(file, doc);
else
  assert.equal(
    readFileSync(file, "utf8").replaceAll("\r\n", "\n") === doc,
    true,
    "Dependency inventory changed. Review and regenerate.",
  );
for (const patch of [
  { resolved: "https://other.invalid/a" },
  { integrity: "invalid" },
  { hasInstallScript: true },
  { license: "UNKNOWN" },
  { inBundle: true },
]) {
  const changed = structuredClone(lock);
  Object.assign(changed.packages["node_modules/react"], patch);
  assert.throws(() => inventory(pkg, changed));
}
console.log(
  "PASS",
  rows.length,
  "locked packages, exact direct versions, source, integrity, licenses, script policy and five negative checks",
);
