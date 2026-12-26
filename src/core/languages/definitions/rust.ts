import type { Profile } from "../profile";
export const rustProfile: Profile = {
  id: "rust",
  name: "Rust",
  badge: "RS",
  extensions: [".rs"],
  notes:
    "Conventional mod files and simple use paths. Macros, conditional compilation and workspace aliases may change the result.",
  rules: () => ({
    comments: ["//"],
    blocks: [["/*", "*/"]],
    quotes: '"',
    keywords:
      "pub mod use crate as super self fn trait struct enum impl let mut for match vec return if else const async await unsafe default type",
    scan({ code, link, define, file }) {
      for (const m of code.matchAll(/\bmod\s+(\w+)\s*;/g)) {
        const stem = file.split("/").pop()!.replace(/\.rs$/, "");
        link((/^(?:main|mod|lib)$/.test(stem) ? "" : stem + "/") + m[1], "path", m.index);
      }
      for (const m of code.matchAll(/\buse\s+((?:\w+::)*\w+)/g)) {
        const parts = m[1].split("::");
        const prefix = parts.shift()!;
        if (!["crate", "super", "self"].includes(prefix)) {
          link(prefix, "library", m.index);
          continue;
        }
        if (parts.length > 1) parts.pop();
        if (parts.length)
          link((prefix === "super" ? "../" : "") + parts.join("/"), "path", m.index);
      }
      for (const m of code.matchAll(/\b(fn|struct|trait|enum|type|const)\s+(\w+)/g))
        define(
          m[2],
          m[1] === "fn"
            ? "function"
            : m[1] === "enum"
              ? "enum"
              : m[1] === "trait"
                ? "interface"
                : "type",
        );
    },
  }),
};
