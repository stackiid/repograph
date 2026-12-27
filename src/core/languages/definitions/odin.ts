import type { Profile } from "../profile";
export const odinProfile: Profile = {
  id: "odin",
  name: "Odin",
  badge: "OD",
  extensions: [".odin"],
  notes:
    "Literal local package imports, procedure and type declarations. A package with several owners is reported as ambiguous.",
  modulePaths: true,
  rules: () => ({
    comments: ["//"],
    blocks: [["/*", "*/"]],
    keywords:
      "package import foreign proc struct enum union map dynamic when if else do switch case for in distinct defer return using true false int",
    scan({ code, literal, link, namespace, define }) {
      const pkg = /^\s*package\s+(\w+)/.exec(code);
      if (pkg) namespace(pkg[1]);
      const m = /^\s*import\s+(?:\w+\s+)?"/.exec(code);
      if (m) {
        const v = literal(m[0].indexOf('"'));
        if (v)
          link(
            v.replace(/^\.\//, "").split("/").pop()!,
            v.includes(":") ? "external" : "unit",
            m.index,
          );
      }
      const d = /^\s*(\w+)\s*::\s*(\w+)?/.exec(code);
      if (d)
        define(
          d[1],
          d[2] === "proc" ? "function" : /struct|enum|union/.test(d[2]) ? "type" : "variable",
        );
    },
  }),
};
