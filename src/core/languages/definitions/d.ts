import type { Profile } from "../profile";
export const dProfile: Profile = {
  id: "d",
  name: "D",
  badge: "D",
  extensions: [".d", ".di"],
  notes:
    "Module names and selective, aliased or static imports. Mixins and conditional build flags are not evaluated.",
  modulePaths: true,
  rules: () => ({
    comments: ["//"],
    blocks: [
      ["/*", "*/"],
      ["/+", "+/"],
    ],
    keywords:
      "module import static public private alias struct class enum template interface scope void const immutable auto pure int if return string mixin in out",
    scan({ code, define, link, namespace }) {
      const module = /\bmodule\s+([\w.]+)/.exec(code);
      if (module) namespace(module[1]);
      for (const m of code.matchAll(/\bimport\s+([^;:]+)/g)) {
        for (const one of m[1].split(",")) {
          const v = one.trim().split("=").pop()!.trim();
          if (/^[\w.]+$/.test(v)) link(v, "unit", code.indexOf(v, m.index));
        }
      }
      for (const m of code.matchAll(/\b(?:struct|class|enum|interface|template|alias)\s+(\w+)/g))
        define(m[1], "type");
      for (const m of code.matchAll(
        /\b(?!new\b|return\b|throw\b)[\w\[\]]+\s+([a-zA-Z_]\w*)\s*\([^;{}]*\)\s*(?=[{;]|$)/g,
      ))
        define(m[1], "function");
    },
  }),
};
