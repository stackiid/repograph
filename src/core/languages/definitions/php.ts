import type { Profile } from "../profile";
export const phpProfile: Profile = {
  id: "php",
  name: "PHP",
  badge: "PHP",
  extensions: [".php", ".php5", ".phtml", ".php8"],
  notes:
    "Literal includes, __DIR__ and qualified declarations. Autoloader execution is outside the graph.",
  rules: () => ({
    comments: ["//", "#"],
    hashAttribute: true,
    blocks: [["/*", "*/"]],
    keywords:
      "php require_once include_once require include echo foreach use namespace function interface class new public private protected static abstract final extends implements return as if else",
    scan({ code, namespace, link, define, literal }) {
      const ns = /\bnamespace\s+([\w\\]+)/.exec(code);
      if (ns) namespace(ns[1].replace(/\\/g, "."));
      for (const m of code.matchAll(
        /\b(?:include|require)(?:_once)?\b\s*\(?\s*(?:(__DIR__)\s*\.\s*)?("?)/gi,
      )) {
        const value = m[2] ? literal(m.index! + m[0].indexOf('"')) : "";
        if (!value || value.includes("$") || /^\s*\./.test(code.slice(m.index! + m[0].length)))
          link("computed include", "dynamic", m.index);
        else link(m[1] ? value.replace(/^\/+/, "") : value, "path", m.index);
      }
      for (const m of code.matchAll(/\buse\s+(?:function\s+|const\s+)?([\w\\]+)/g))
        link(m[1].replace(/^\\/, "").replace(/\\/g, "."), "module", m.index);
      for (const m of code.matchAll(/\b(class|function|trait|interface|enum)\s+&?(\w+)/g))
        define(m[2], m[1] === "function" ? "function" : "class");
    },
  }),
};
