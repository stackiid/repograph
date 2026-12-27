import type { Profile } from "../profile";
export const coffeescriptProfile: Profile = {
  id: "coffeescript",
  name: "CoffeeScript",
  badge: "COF",
  extensions: [".coffee", ".litcoffee"],
  notes:
    "Literal require and ES imports, classes and arrow functions. Interpolated paths, generated code and literate prose can leave gaps.",
  interpreter: "coffee",
  rules: () => ({
    comments: ["#"],
    blocks: [
      ["###", "###"],
      ['"""', '"""'],
      ["'''", "'''"],
    ],
    keywords:
      "require import from export default module class extends if then else unless for in of when while loop return yield new this super and or not is isnt true false yes no do try catch",
    scan({ code, link, define, literal, file }) {
      if (file.endsWith(".litcoffee") && !/^(?:    |\t)/.test(code)) return;
      const cls = /^\s*(?:export\s+(?:default\s+)?)?class\s+([\w$]+)/.exec(code);
      if (cls) define(cls[1], "class", cls[0].length - cls[1].length);
      const fn =
        /^\s*(?:export\s+)?(?:[\w$]+\.)*([\w$]+)\s*[:=]\s*(?:async\s+)?(?:\([^)]*\)\s*)?[-=]>/.exec(
          code,
        );
      if (fn) define(fn[1], "function", fn[0].indexOf(fn[1]));
      for (const m of code.matchAll(/\b(?:require|import)(?:\s*\(\s*|\s+)(?=")|\bfrom\s+(?=")/g)) {
        const pos = m.index! + m[0].length,
          v = literal(pos);
        if (!v || v.includes("#{") || /^\s*\+/.test(code.slice(pos + 1)))
          link("<computed import>", "dynamic", pos);
        else
          link(
            v,
            v.startsWith(".") ? "path" : "external",
            pos,
            "import",
            /\.[cm]?js$/i.test(v) ? "javascript" : undefined,
          );
      }
      for (const m of code.matchAll(/\brequire(?:\s*\(\s*|\s+)(?=[\w$])/g))
        link("<computed require>", "dynamic", m.index);
    },
  }),
};
