import { readFileSync } from "node:fs";
import { publicSite } from "./site/server";
import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  build: {
    outDir:
      mode === "legacy"
        ? "node_modules/.rg-legacy/import"
        : mode === "private"
          ? "private-dist"
          : "dist",
  },
  publicDir: mode === "private" ? false : "public",
  base: "./",
  appType: "mpa",
  plugins: [
    react(),
    tailwindcss(),
    viteSingleFile(),
    {
      name: "repograph-local-font-notices",
      transformIndexHtml: {
        order: "post",
        handler(html) {
          const notices = ["inter", "jetbrains-mono"].map((name) =>
            readFileSync(path.join(__dirname, "src/shared/theme/fonts", name + "-OFL.txt"), "utf8"),
          );
          for (const name of ["@xyflow/react", "@xyflow/system"]) {
            notices.push(
              name +
                "\n" +
                readFileSync(path.join(__dirname, "node_modules", name, "LICENSE"), "utf8"),
            );
          }
          // Keep Motion and typeface grants with standalone and offline copies.
          for (const name of ["motion", "motion-dom", "motion-utils", "framer-motion"]) {
            notices.push(
              name +
                "\n" +
                readFileSync(path.join(__dirname, "node_modules", name, "LICENSE.md"), "utf8"),
            );
          }
          for (const name of [
            "javascript",
            "html",
            "css",
            "json",
            "markdown",
            "common",
            "highlight",
            "lr",
            "go",
            "java",
            "python",
          ]) {
            notices.push(
              "@lezer/" +
                name +
                "\n" +
                readFileSync(path.join(__dirname, "node_modules/@lezer", name, "LICENSE"), "utf8"),
            );
          }
          const tab = readFileSync(path.join(__dirname, "src/shared/brand/assets/favicon.svg"));
          return html
            .replace("__RG_TAB__", tab.toString("base64"))
            .replace(
              "</body>",
              () =>
                '<template id="font-licenses">' +
                notices.join("\n").replace(/&/g, "&amp;").replace(/</g, "&lt;") +
                "</template></body>",
            );
        },
      },
    },
    ...(mode === "private" || mode === "legacy" ? [] : [publicSite()]),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
}));
