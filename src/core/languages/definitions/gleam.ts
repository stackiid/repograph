import type { Profile } from "../profile";
export const gleamProfile: Profile = {
  id: "gleam",
  name: "Gleam",
  badge: "GLM",
  extensions: [".gleam"],
  notes:
    "Local module imports, type constructors, functions and constants. Package resolution is limited to available files.",
  modulePaths: true,
  rules: () => ({
    comments: ["//"],
    quotes: '"',
    keywords:
      "import as pub fn type opaque const let assert case if todo panic use external true false",
    scan({ code, link, define }) {
      const imp = /^\s*import\s+([a-z][\w/]*)/.exec(code);
      if (imp) link(imp[1], "unit", imp.index);
      const decl = /^\s*(?:pub\s+)?(?:opaque\s+)?(fn|type|const)\s+(\w+)/.exec(code);
      if (decl)
        define(decl[2], decl[1] === "fn" ? "function" : decl[1] === "type" ? "type" : "variable");
    },
  }),
};
