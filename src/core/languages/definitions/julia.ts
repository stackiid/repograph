import type { Profile } from "../profile";
export const juliaProfile: Profile = {
  id: "julia",
  name: "Julia",
  badge: "JL",
  extensions: [".jl"],
  notes:
    "Literal includes, using, import and named functions. Package environments and metaprogramming may change dependencies.",
  modulePaths: true,
  interpreter: "julia",
  rules: () => ({
    comments: ["#"],
    blocks: [
      ["#=", "=#"],
      ['"""', '"""'],
    ],
    quotes: '"',
    keywords:
      "module baremodule struct include using import export function begin let end mutable macro return if else elseif for while in try catch do const nothing true false",
    scan({ code, link, define, literal, namespace }) {
      const decl =
        /^\s*(module|baremodule|function|macro|(?:mutable\s+)?struct|abstract\s+type|const)\s+([\w!]+)/.exec(
          code,
        );
      if (decl) {
        if (decl[1].endsWith("module")) namespace(decl[2]);
        define(
          decl[2],
          /^(function|macro)$/.test(decl[1])
            ? "function"
            : decl[1] === "const"
              ? "variable"
              : "type",
        );
      }
      const short = /^\s*([\w!]+)\s*\([^)]*\)\s*=(?!=)/.exec(code);
      if (short) define(short[1], "function");
      for (const m of code.matchAll(/\binclude\s*\(\s*("?)/g)) {
        const v = m[1] ? literal(m.index! + m[0].indexOf('"')) : "";
        link(v || "computed include", !v || v.includes("$") ? "dynamic" : "path", m.index);
      }
      const imp = /^\s*(?:using|import)\s+([^:;]+)/.exec(code);
      if (imp)
        for (const name of imp[1].split(",")) {
          const part = /^\s*\.*(\w+)/.exec(name);
          if (part) link(part[1], "unit", code.indexOf(part[1]));
        }
    },
  }),
};
