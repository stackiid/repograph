import { build } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { viteSingleFile } from "vite-plugin-singlefile";
import { read, image } from "./parts.mjs";
const notices = [
  ...["motion", "motion-dom", "motion-utils", "framer-motion"].map((p) => p + "/LICENSE.md"),
  ...["react", "react-dom", "scheduler"].map((p) => p + "/LICENSE"),
  ...[
    "free-solid-svg-icons",
    "fontawesome-svg-core",
    "react-fontawesome",
    "fontawesome-common-types",
  ].map((p) => "@fortawesome/" + p + "/LICENSE.txt"),
]
  .map((path) => path + "\n" + read("node_modules/" + path))
  .concat(
    ["inter", "jetbrains-mono"].map((name) => read("src/shared/theme/fonts/" + name + "-OFL.txt")),
  )
  .join("\n")
  .replaceAll("<", "&lt;");
await build({
  configFile: false,
  root: resolve("tests/ui/gallery"),
  base: "./",
  resolve: { alias: { "@": resolve("src") } },
  plugins: [
    react(),
    viteSingleFile(),
    {
      name: "gallery-attribution",
      transformIndexHtml: {
        order: "post",
        handler: (html) =>
          html
            .replace("</head>", '<link rel="icon" href="' + image("favicon.svg") + '"></head>')
            .replace("</body>", () => "<template>" + notices + "</template></body>"),
      },
    },
  ],
  build: { outDir: resolve("review-dist/repograph/controls"), emptyOutDir: true },
});
