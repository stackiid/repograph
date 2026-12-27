import type { Profile } from "../profile";
export const fsharpProfile: Profile = {
  id: "fsharp",
  name: "F#",
  badge: "F#",
  extensions: [".fs", ".fsx", ".fsi"],
  notes:
    "Source loads, named modules, open clauses and let bindings. Build-time project ordering is approximate.",
  modulePaths: true,
  moduleCase: "capitalize",
  rules: () => ({
    comments: ["//"],
    blocks: [
      ["(*", "*)"],
      ['"""', '"""'],
    ],
    quotes: '"',
    identifierQuote: true,
    keywords:
      "module namespace type open let rec and do match with function fun in if then else abstract member private public internal seq return yield load",
    scan({ code, link, define, literal, namespace }) {
      const decl =
        /^\s*(module|namespace|type|exception|let|and)\s+(?:(?:private|internal|rec|inline|mutable|public)\s+)*([\w.']+)/.exec(
          code,
        );
      if (decl) {
        const kind = decl[1];
        if (kind === "module" || kind === "namespace") namespace(decl[2]);
        define(
          decl[2],
          /let|and/.test(kind)
            ? /^\s*=/.test(code.slice(decl[0].length))
              ? "variable"
              : "function"
            : "type",
        );
      }
      const op = /^\s*open\s+(?:type\s+)?([\w.]+)/.exec(code);
      if (op) link(op[1], "unit", op.index);
      if (/^\s*#load\b/.test(code))
        for (const m of code.matchAll(/"/g)) link(literal(m.index!), "path", m.index);
      for (const m of code.matchAll(/\b([A-Z]\w*)\.[a-z]\w*/g))
        link(m[1], "optional-unit", m.index);
    },
  }),
};
