import type { Profile } from "../profile";
export const haxeProfile: Profile = {
  id: "haxe",
  name: "Haxe",
  badge: "HX",
  extensions: [".hx"],
  notes:
    "Packages, imports, using clauses and named types. Macro expansion, wildcard packages and compiler flags can change resolution.",
  rules: () => ({
    comments: ["//"],
    blocks: [["/*", "*/"]],
    keywords:
      "package import using class interface extends implements enum abstract typedef override public static private inline final var function return new if else for try catch true false this",
    scan({ code, namespace, link, define }) {
      const pkg = /(?:^|;)\s*package\s+([\w.]+)/.exec(code);
      if (pkg) namespace(pkg[1]);
      for (const m of code.matchAll(/(?:^|;)\s*(?:import|using)\s+([\w.]+\*?)/g))
        link(m[1], m[1].includes("*") ? "external" : "module", m.index);
      for (const m of code.matchAll(
        /\b(class|interface|abstract|typedef|enum|function|var|final)\s+(\w+)/g,
      ))
        define(
          m[2],
          m[1] === "function"
            ? "function"
            : m[1] === "class"
              ? "class"
              : /var|final/.test(m[1])
                ? "variable"
                : "type",
          m.index! + m[0].length - m[2].length,
        );
    },
  }),
};
