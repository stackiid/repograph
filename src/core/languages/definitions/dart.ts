import type { Profile } from "../profile";
export const dartProfile: Profile = {
  id: "dart",
  name: "Dart",
  badge: "DRT",
  extensions: [".dart"],
  notes:
    "Local Dart imports, exports and parts. SDK and unconfigured package references stay external.",
  rules: () => ({
    comments: ["//"],
    blocks: [
      ["/*", "*/"],
      ['"""', '"""'],
    ],
    keywords:
      "import export part of show as hide class abstract final const enum mixin extends implements static var void String int bool double return if else async await new late dynamic",
    scan({ code, define, literal, link }) {
      for (const m of code.matchAll(/\b(import|export|part)(?:\s+of)?\s+"/g)) {
        const v = literal(m.index! + m[0].indexOf('"'));
        if (v)
          link(
            v,
            v.includes("$") ? "dynamic" : v.includes(":") ? "external" : "path",
            m.index,
            m[1] === "export" ? "re-export" : "import",
          );
      }
      for (const m of code.matchAll(/\b(?:class|enum|mixin|extension|typedef)\s+(\w+)/g))
        define(m[1], "class");
      for (const m of code.matchAll(
        /\b(?!return\b|new\b)[\w<>?]+\s+(\w+)\s*\([^;{}]*\)\s*(?:async\s*)?(?=[{;]|=>|$)/g,
      ))
        define(m[1], "function");
    },
  }),
};
