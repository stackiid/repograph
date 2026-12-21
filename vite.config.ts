import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  base: "./",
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
          // Keep Motion and typeface grants with standalone and offline copies.
          for (const name of ["motion", "motion-dom", "motion-utils", "framer-motion"]) {
            notices.push(
              name +
                "\n" +
                readFileSync(path.join(__dirname, "node_modules", name, "LICENSE.md"), "utf8"),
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
    {
      name: "repograph-offline-shell",
      apply: "build",
      writeBundle({ dir }) {
        if (!dir) throw new Error("Expected a static build directory.");
        const html = readFileSync(path.join(dir, "index.html"));
        const hash = createHash("sha256").update(html).digest("hex");
        const template = readFileSync(
          path.join(__dirname, "src/features/offline/shell.js"),
          "utf8",
        );
        writeFileSync(
          path.join(dir, "repograph-sw.js"),
          template.replace("__REPOGRAPH_SHA256__", hash),
        );
      },
    },
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
