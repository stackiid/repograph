import { createHash } from "node:crypto";
import {
  cpSync,
  rmSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { read, image } from "./parts.mjs";
import { home } from "./home.mjs";
import { open, saved } from "./import.mjs";
import { workspace } from "./workspace.mjs";

const dest = "review-dist/repograph";
rmSync("review-dist", { force: true, recursive: true });
cpSync("dist", dest, { recursive: true });
mkdirSync(dest + "/review", { recursive: true });
const fonts = "src/shared/theme/fonts/";
const shared = [
  "palette",
  "typography",
  "spacing",
  "motion",
  "scrollbars",
  "compatibility",
]
  .map((name) => read("src/shared/theme/" + name + ".css"))
  .join("\n")
  .replace(
    /\.\/fonts\/([\w.-]+)/g,
    (_, name) =>
      "data:font/woff2;base64," + readFileSync(fonts + name).toString("base64"),
  );
const notices = [
  read(fonts + "inter-OFL.txt"),
  read(fonts + "jetbrains-mono-OFL.txt"),
  read("src/shared/brand/assets/Apache-2.0.txt"),
  read("dist/notices/fontawesome.txt"),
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
page(
  "/review/index.html",
  [
    ["home", "Home", home()],
    ...["zip", "github", "snapshot", "reading", "failed"].map((k) => [
      k,
      "Import",
      open(k),
    ]),
    ["saved", "Saved projects", saved],
    ...["map", "files", "table", "source"].map((k) => [
      k,
      "Workspace",
      workspace(k),
    ]),
  ],
  ["base", "home", "import", "workspace"],
);
const hash = (html) => createHash("sha256").update(html).digest("hex");
// Default single-document installation for isolated CI. Release runs also use trusted builds.
const old = "review-dist/legacy";
mkdirSync(old, { recursive: true });
// Rebuild the historical one-document client with its own registration protocol.
// Do not let a one-document response certify a current production installation.
// This extra Vite invocation has no output directory and no runtime imports in dist.
const { build } = await import("vite");
const simulated = await build({
  mode: "legacy",
  build: { write: false },
  plugins: [
    {
      name: "historical-offline-contract",
      enforce: "pre",
      load(id) {
        if (
          id
            .replaceAll("\\\\", "/")
            .endsWith("/src/features/offline/registration.ts")
        ) {
          return read("tests/ui/previousRegistration.ts");
        }
      },
    },
  ],
});
const previous = [simulated]
  .flat()
  .flatMap((b) => b.output)
  .find((item) => item.fileName === "index.html");
if (
  !previous ||
  previous.type !== "asset" ||
  typeof previous.source !== "string"
)
  throw Error("Missing historical fixture");
const legacy = previous.source.replace(
  /<meta name="repograph-entry"[^>]*>/,
  "",
);
writeFileSync(old + "/index.html", legacy);
const worker = read("src/features/offline/shell.js")
  .replace("__REPOGRAPH_SHA256__", hash(legacy))
  .replace("__REPOGRAPH_APP_SHA256__", "")
  .replace('"ui3:" + ', "");
writeFileSync(old + "/repograph-sw.js", worker);
console.log(
  "Local staging only. Serve review-dist and open /repograph/ or /repograph/review/",
);
