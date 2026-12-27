import type { Profile } from "../profile";
export const racketProfile: Profile = {
  id: "racket",
  name: "Racket",
  badge: "RKT",
  extensions: [".rkt", ".rktl", ".rktd"],
  notes:
    "Local require forms, file paths, definitions and structures. Collection paths and macro-generated imports may remain external.",
  claims: {
    ".scm": /^\s*#lang\s+(?:typed\/)?racket(?:\b|\/)/m,
    ".ss": /^\s*#lang\s+(?:typed\/)?racket(?:\b|\/)/m,
  },
  interpreter: "racket",
  rules: () => ({
    comments: [";"],
    blocks: [["#|", "|#"]],
    quotes: '"',
    keywords:
      "lang require provide only-in prefix-in rename-in except-in for-syntax file define define-values define-syntax define-syntax-rule struct module module+ lambda let letrec cond if when begin match quote list",
    scan({ code, define, link, literal, state }) {
      for (const m of code.matchAll(
        /\((define(?:-syntax(?:-rule)?)?|struct|module\+?)\s+(\(\s*)?([\w+*?!<>/-]+)/g,
      )) {
        define(
          m[3],
          m[1] === "struct" || m[1].startsWith("module") ? "type" : m[2] ? "function" : "variable",
          m.index! + m[0].length - m[3].length,
        );
      }
      let depth = Number(state.get("require") || 0);
      for (const token of code.matchAll(/\(\s*require\b|[()[\]"]/g)) {
        const item = token[0];
        if (item.length > 1) {
          depth++;
          continue;
        }
        if (!depth) continue;
        if (item === "(" || item === "[") depth++;
        else if (item === ")" || item === "]") depth--;
        else {
          const path = literal(token.index!);
          if (path) link(path, "path", token.index);
        }
      }
      if (depth) state.set("require", String(depth));
      else state.delete("require");
      for (const inc of code.matchAll(/\((?:include|load)\s+"/g)) {
        const at = inc.index! + inc[0].length - 1;
        const v = literal(at);
        if (v) link(v, "path", at);
      }
    },
  }),
};
