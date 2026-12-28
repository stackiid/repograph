import { readFileSync, writeFileSync, mkdirSync, renameSync } from "node:fs";
import { dirname, join } from "node:path";
import { createHash } from "node:crypto";
import { buildSync, transformSync } from "esbuild";

import { stageEntry } from "./entry.mjs";
import { layout } from "./shared/layout.mjs";
import { assets, entries, fileFor, identity, pathFor, drafts } from "./settings.mjs";
import coverage from "./catalog/page.mjs";
import home from "./pages/home.mjs";
import guide from "./pages/guide.mjs";
import about from "./pages/about.mjs";
import story from "./pages/story.mjs";
import how from "./pages/how-it-works.mjs";
import contact from "./contact/view.mjs";
import privacy from "./pages/privacy.mjs";
import terms from "./pages/terms.mjs";
import permissions from "./pages/permissions.mjs";
import missing from "./pages/missing.mjs";
const pages = {
  coverage,
  home,
  guide,
  about,
  story,
  "how-it-works": how,
  contact,
  privacy,
  terms,
  permissions,
  missing,
};
const read = (file) => readFileSync(file, "utf8");
// Apply the project's punctuation convention to distributed notice text.
export function readAsset(file) {
  return file.endsWith(".txt") ? read(file).replaceAll("\u2014", "-") : readFileSync(file);
}
const data = (file) => readFileSync(file).toString("base64");
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
export function script(file) {
  return buildSync({
    entryPoints: ["site/" + file + ".ts"],
    bundle: true,
    write: false,
    format: "iife",
    target: "es2020",
    minify: true,
    legalComments: "none",
  }).outputFiles[0].text;
}
export function common() {
  const css = ["palette", "typography", "spacing", "motion", "scrollbars"]
    .map((n) => read("src/shared/theme/" + n + ".css"))
    .join("\n")
    .replace(
      /\.\/fonts\/([\w.-]+)/g,
      (_, n) => "data:font/woff2;base64," + data("src/shared/theme/fonts/" + n),
    );
  return {
    touch: "data:image/png;base64," + data(assets["assets/apple-touch-icon.png"]),
    theme: script("shared/theme"),
    behavior: script("shared/boot"),
    filter: script("catalog/filter"),
    contact: script("contact/form"),
    icon: "data:image/svg+xml;base64," + data(assets["favicon.svg"]),
    css: css + read("site/styles/base.css") + read("site/styles/choices.css"),
    notices: Object.entries(assets)
      .filter(([k]) => k.startsWith("notices/"))
      .map(([, file]) => readAsset(file))
      .join("\n")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;"),
  };
}
export function render(key, bundle) {
  const styles =
    key === "coverage"
      ? ["coverage"]
      : key === "home"
        ? ["home", "discovery"]
        : key === "contact"
          ? ["article", "contact"]
          : ["article"];
  // The offline catalog embeds the complete icon set and no external styles.
  // Prefer locally installed Inter and JetBrains Mono with the system fallbacks.
  const base =
    key === "coverage"
      ? bundle.css.replace(
          /@font-face\s*\{\s*font-family:\s*(?:"JetBrains Mono"|Inter);[^}]*\}/g,
          "",
        )
      : bundle.css;
  const css = transformSync(
    base + styles.map((n) => read("site/styles/" + n + ".css")).join("\n"),
    { loader: "css", minify: true, target: "es2020" },
  ).code;
  return layout(key, pages[key], { ...bundle, css });
}
export function generate(dir) {
  const app = join(dir, "import/index.html");
  mkdirSync(dirname(app), { recursive: true });
  renameSync(join(dir, "index.html"), app);
  writeFileSync(app, stageEntry(read(app), script("shared/transition")));
  const out = (file, content) => writeFileSync(join(dir, file), content);
  const bundle = common();
  for (const key of Object.keys(entries)) {
    mkdirSync(dirname(join(dir, fileFor(key))), { recursive: true });
    out(fileFor(key), render(key, bundle));
  }
  for (const [name, path] of Object.entries(assets)) {
    mkdirSync(dirname(join(dir, name)), { recursive: true });
    out(name, readAsset(path));
  }
  const urls = Object.keys(entries)
    .filter((key) => key !== "missing" && !drafts.has(key))
    .map((key) => identity.base + pathFor(key));
  out(
    "sitemap.xml",
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls.map((url) => "<url><loc>" + url + "</loc></url>").join("\n") +
      "\n</urlset>\n",
  );
  out("robots.txt", "User-agent: *\nAllow: /\nSitemap: " + identity.base + "sitemap.xml\n");
  const files = [
    ...Object.keys(entries).map(fileFor),
    ...Object.keys(assets),
    "robots.txt",
    "sitemap.xml",
    "import/index.html",
  ];
  const hashes = Object.fromEntries(
    files.sort().map((name) => [name, sha(readFileSync(join(dir, name)))]),
  );
  const worker = read("src/features/offline/shell.js")
    .replace("__REPOGRAPH_SHA256__", hashes["index.html"])
    .replace("__REPOGRAPH_APP_SHA256__", hashes["import/index.html"]);
  out("repograph-sw.js", worker);
  out(
    "build-manifest.json",
    JSON.stringify(
      { version: 3, base: identity.base, files: { ...hashes, "repograph-sw.js": sha(worker) } },
      null,
      2,
    ) + "\n",
  );
}
