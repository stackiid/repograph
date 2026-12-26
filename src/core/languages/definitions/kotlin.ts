import type { Profile } from "../profile";
export const kotlinProfile: Profile = {
  id: "kotlin",
  name: "Kotlin",
  badge: "KT",
  extensions: [".kt", ".kts"],
  notes:
    "Explicit package imports and type constructors. No Gradle classpath or generated sources.",
  rules: () => ({
    comments: ["//"],
    blocks: [
      ["/*", "*/"],
      ['"""', '"""'],
    ],
    keywords:
      "package import as data typealias class object companion fun interface return private protected open internal public suspend inline override constructor val var if else when is in",
    scan({ code, define, link, namespace }) {
      const ns = /\bpackage\s+([\w.]+)/.exec(code);
      if (ns) namespace(ns[1]);
      for (const m of code.matchAll(/\bimport\s+([\w.*]+)/g))
        link(m[1].replace(/\.\*$/, ""), m[1].endsWith("*") ? "namespace" : "module", m.index);
      for (const m of code.matchAll(
        /\b(fun|class|object|interface|typealias|val|var)\s+(?:<[^>]+>\s+)?(?:\w+\.)?(\w+)/g,
      ))
        define(
          m[2],
          m[1] === "fun"
            ? "function"
            : m[1] === "interface"
              ? "interface"
              : /val|var/.test(m[1])
                ? "variable"
                : "class",
        );
      for (const m of code.matchAll(/\b([A-Z]\w*)\s*\(/g)) link(m[1], "implicit", m.index);
    },
  }),
};
