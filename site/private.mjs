import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { stageEntry } from "./entry.mjs";

const file = "private-dist/index.html";
if (readdirSync("private-dist").join() !== "index.html")
  throw Error("The private entry must be self-contained.");
const page = stageEntry(readFileSync(file, "utf8"), "")
  .replace(/<a href="\.\.\/index\.html">Return Home<\/a>/g, "")
  .replace("Opening Import", "Opening private workspace")
  .replace("Check your connection and retry.", "Reopen the extracted file.")
  .replace("If Import cannot open, reconnect and retry.", "Reopen the extracted file if needed.")
  .replace("Import a project | RepoGraph", "Private workspace | RepoGraph");
for (const forbidden of [
  "api.github.com",
  "raw.githubusercontent.com",
  "github.com/stackiid/repograph",
  '/github"',
  "repograph-sw.js",
  "formspree.io",
  "Analyze Public Repo",
  "pick-github",
  "github-repo-url",
  "navigator.serviceWorker.register",
  "/contact/",
]) {
  if (page.includes(forbidden)) throw Error("Remote path retained: " + forbidden);
}
const hashes = [...page.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(
  ([, s]) =>
    "'sha256-" + createHash("sha256").update(s.replace(/\r\n?/g, "\n")).digest("base64") + "'",
);
if (hashes.length < 3) throw Error("Unexpected private bootstrap.");
const policy = [
  "default-src 'none'",
  "connect-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "object-src 'none'",
  "frame-src 'none'",
  "script-src " + hashes.join(" "),
  "worker-src blob: data:",
  "font-src data:",
  "img-src data: blob:",
  "style-src 'unsafe-inline'",
].join("; ");
writeFileSync(
  file,
  page.replace(
    '<meta charset="UTF-8" />',
    () =>
      '<meta charset="UTF-8" /><meta http-equiv="Content-Security-Policy" content="' +
      policy +
      '">',
  ),
);
if (!readFileSync(file, "utf8").includes(policy)) throw Error("Private CSP missing");
console.log("PASS private standalone page with " + hashes.length + " script hashes");
