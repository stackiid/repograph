import type { Profile } from "../profile";
export const ocamlProfile: Profile = {
  id: "ocaml",
  name: "OCaml",
  badge: "ML",
  extensions: [".ml", ".mli", ".mll", ".mly"],
  notes:
    "Module opens, includes, qualified uses and #use paths. Generated module aliases and build wrapping may differ.",
  modulePaths: true,
  moduleCase: "capitalize",
  interpreter: "ocaml",
  rules: () => ({
    comments: [],
    blocks: [["(*", "*)"]],
    quotes: '"',
    identifierQuote: true,
    keywords:
      "module struct sig end val type class exception include open let rec and fun function in if then else match with mutable object method of",
    scan({ code, link, define, literal }) {
      const decl =
        /^\s*(let|val|and|type|exception|module|class)\s+(?:(?:rec|nonrec|type|private)\s+)*([\w']+)/.exec(
          code,
        );
      if (decl)
        define(
          decl[2],
          /let|and|val/.test(decl[1]) ? "function" : "type",
          decl[0].lastIndexOf(decl[2]),
        );
      const load = /^\s*#(?:use|mod_use)\s*"/.exec(code);
      if (load) link(literal(load[0].indexOf('"')), "path");
      const op = /^\s*(?:open!?|include)\s+([A-Z]\w*)/.exec(code);
      if (op) link(op[1], "unit", op.index);
      for (const m of code.matchAll(/\b([A-Z]\w*)\.\w+/g)) link(m[1], "optional-unit", m.index);
    },
  }),
};
