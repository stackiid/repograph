import type { Plugin } from "vite";
import { readFileSync } from "node:fs";
import { stageEntry } from "./entry.mjs";
import { common, generate, render, script, readAsset } from "./build.mjs";
import { assets, entries, fileFor } from "./settings.mjs";
const routes = new Map<string, string>(
  Object.keys(entries).map((key) => ["/" + fileFor(key), key]),
);
export function publicSite(): Plugin {
  return {
    name: "repograph-public-site",
    writeBundle({ dir }) {
      if (!dir) throw new Error("Missing output directory");
      generate(dir);
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        try {
          const path = (req.url || "/").split("?")[0];
          if (
            path.startsWith("/@") ||
            path.startsWith("/src/") ||
            path.startsWith("/node_modules/")
          )
            return next();
          const file = path.endsWith("/") ? path + "index.html" : path;
          if (file === "/import/index.html" || file === "/import") {
            if (file === "/import") {
              res.writeHead(301, { Location: "/import/" }).end();
              return;
            }
            const app = await server.transformIndexHtml(
              "/index.html",
              stageEntry(readFileSync("index.html", "utf8"), script("shared/transition"), true),
            );
            res.setHeader("Content-Type", "text/html; charset=utf-8");
            res.end(app);
            return;
          }
          if (Object.prototype.hasOwnProperty.call(assets, file.slice(1))) {
            const item = file.slice(1) as keyof typeof assets;
            if (assets[item].startsWith("public/")) return next();
            res.setHeader(
              "Content-Type",
              item.endsWith("txt")
                ? "text/plain"
                : item.endsWith("png")
                  ? "image/png"
                  : item.endsWith("svg")
                    ? "image/svg+xml"
                    : "application/octet-stream",
            );
            res.end(readAsset(assets[item]));
            return;
          }
          if (!path.endsWith("/") && routes.has(path + "/index.html")) {
            res.writeHead(301, { Location: path + "/" }).end();
            return;
          }
          const route = routes.get(file);
          res.statusCode = route ? 200 : 404;
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          res.end(render(route ?? "missing", common()));
        } catch (e) {
          next(e);
        }
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.url || "/").split("?")[0];
        if (
          !req.headers.accept?.includes("text/html") ||
          path === "/import" ||
          path === "/import/" ||
          path === "/import/index.html" ||
          routes.has(path) ||
          routes.has(path + "index.html") ||
          routes.has(path + "/index.html") ||
          Object.prototype.hasOwnProperty.call(assets, path.slice(1)) ||
          ["/build-manifest.json", "/robots.txt", "/sitemap.xml", "/repograph-sw.js"].includes(path)
        )
          return next();
        res.statusCode = 404;
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(readFileSync("dist/404.html"));
      });
    },
  };
}
