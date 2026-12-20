import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { read, image } from "./parts.mjs";
import { home } from "./home.mjs";
import { open, saved } from "./import.mjs";
import { workspace } from "./workspace.mjs";

const dest = "review-dist/repograph";
for (const path of [dest + "/review", dest + "/import"]) mkdirSync(path, { recursive: true });
const nested = read("dist/index.html").replace(
  "<head>",
  '<head><meta name="repograph-entry" content="import">',
);
writeFileSync(dest + "/import/index.html", nested);
const fonts = "src/shared/theme/fonts/";
const shared = ["palette", "typography", "spacing", "motion", "compatibility"]
  .map((name) => read("src/shared/theme/" + name + ".css"))
  .join("\n")
  .replace(
    /\.\/fonts\/([\w.-]+)/g,
    (_, name) => "data:font/woff2;base64," + readFileSync(fonts + name).toString("base64"),
  );
const notices = [
  read(fonts + "inter-OFL.txt"),
  read(fonts + "jetbrains-mono-OFL.txt"),
  read("src/shared/brand/assets/Apache-2.0.txt"),
  "Material Symbols by Google. Rounded account_tree, unmodified path.",
  read("node_modules/@fortawesome/free-solid-svg-icons/LICENSE.txt"),
]
  .join("\n")
  .replaceAll("<", "&lt;");
function page(file, frames, sheets) {
  const css =
    shared +
    read("src/shared/brand/brand.css") +
    sheets.map((s) => read("tests/ui/" + s + ".css")).join("\n");
  const html = frames
    .map(
      ([key, title, body], i) =>
        `<article data-screen="${key}" data-title="${title}" ${i ? "hidden" : ""}>${body}</article>`,
    )
    .join("\n");
  writeFileSync(
    dest + file,
    `<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta name="robots" content="noindex,nofollow">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>RepoGraph design preview</title>
    <link rel="icon" href="${image("favicon.svg")}"><style>${css}</style></head><body>
    ${html}
    <template>${notices}</template><script>${read("tests/ui/navigation.js")}</script></body></html>`,
  );
}
page("/index.html", [["home", "Home", home(true)]], ["base", "home"]);
page(
  "/review/index.html",
  [
    ["home", "Home", home()],
    ...["zip", "github", "snapshot", "reading", "failed"].map((k) => [k, "Import", open(k)]),
    ["saved", "Saved projects", saved],
    ...["map", "files", "table", "source"].map((k) => [k, "Workspace", workspace(k)]),
  ],
  ["base", "home", "import", "workspace"],
);
const hash = (html) => createHash("sha256").update(html).digest("hex");
const worker = read("src/features/offline/shell.js")
  .replace("__REPOGRAPH_SHA256__", hash(read(dest + "/index.html")))
  .replace('const appDigest = "";', 'const appDigest = "' + hash(nested) + '";');
writeFileSync(dest + "/repograph-sw.js", worker);
console.log("Local staging only. Serve review-dist and open /repograph/ or /repograph/review/");
