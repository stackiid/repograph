import type { Profile } from "../profile";
export const groovyProfile: Profile = {
  id: "groovy",
  name: "Groovy",
  badge: "GR",
  extensions: [".groovy", ".gvy", ".gy", ".gsh", ".gradle"],
  notes:
    "Explicit imports, local script applications and declarations. Dynamic Gradle APIs are outside analysis.",
  rules: () => ({
    comments: ["//"],
    blocks: [
      ["/*", "*/"],
      ['"""', '"""'],
    ],
    keywords:
      "import package def class trait void static extends implements as public private protected new return if else println abstract interface final true false null",
    scan({ code, link, namespace, define, literal }) {
      const ns = /\bpackage\s+([\w.]+)/.exec(code);
      if (ns) namespace(ns[1]);
      for (const m of code.matchAll(/\bimport\s+(static\s+)?([\w.*]+)/g))
        link(
          m[2].replace(m[1] ? /\.[^.]+$/ : /\.\*$/, ""),
          m[2].endsWith(".*") && !m[1] ? "namespace" : "module",
          m.index,
        );
      for (const m of code.matchAll(/\b(?:apply\s+from\s*:|evaluate\s*\()\s*"/g))
        link(literal(m.index! + m[0].indexOf('"')), "path", m.index);
      for (const m of code.matchAll(/\b(class|trait|interface|enum|def|void)\s+(\w+)/g))
        define(m[2], /def|void/.test(m[1]) ? "function" : "class");
    },
  }),
};
