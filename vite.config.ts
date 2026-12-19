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
