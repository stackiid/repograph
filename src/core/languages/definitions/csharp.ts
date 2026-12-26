import type { Profile } from "../profile";
export const csharpProfile: Profile = {
  id: "csharp",
  name: "C#",
  badge: "C#",
  extensions: [".cs", ".csx"],
  notes:
    "Resolves declared namespaces and unambiguous type references. Generated and partial classes may have multiple owners.",
  rules: () => ({
    comments: ["//"],
    blocks: [["/*", "*/"]],
    keywords:
      "using global namespace record class struct enum static public private protected internal interface void string int partial this new return var async Task await default sealed",
    scan({ code, link, namespace, define }) {
      const ns = /\bnamespace\s+([\w.]+)/.exec(code);
      if (ns) namespace(ns[1]);
      for (const m of code.matchAll(/\busing\s+(?:static\s+)?(?:\w+\s*=\s*)?([\w.]+)\s*;/g))
        link(m[1], "namespace", m.index);
      for (const m of code.matchAll(/\b(class|enum|struct|record|interface)\s+([A-Za-z_]\w*)/g))
        define(m[2], m[1] === "interface" ? "interface" : m[1] === "enum" ? "enum" : "class");
      for (const m of code.matchAll(/\b(?:new\s+|:\s*)([A-Z]\w*(?:\.\w+)*)/g))
        link(m[1], "implicit", m.index);
      for (const m of code.matchAll(
        /\b(?!new\b|return\b|throw\b)\w+[<>?\w]*\s+(\w+)\s*\([^;{}]*\)\s*(?=[{;]|=>|$)/g,
      ))
        define(m[1], "method");
    },
  }),
};
