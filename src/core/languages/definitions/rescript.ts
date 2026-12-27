import type { Profile } from "../profile";
export const rescriptProfile: Profile = {
  id: "rescript",
  name: "ReScript",
  badge: "RES",
  extensions: [".res", ".resi"],
  notes:
    "Module opens, aliases, qualified references and external module paths. Interfaces take precedence. Compiler-generated namespaces may differ.",
  modulePaths: true,
  moduleCase: "capitalize",
  rules: () => ({
    comments: ["//"],
    blocks: [["/*", "*/"]],
    quotes: '"\x60',
    keywords:
      "let rec type module open include as and with exception external private switch if else true false when in mutable async await",
    scan({ code, define, link, literal }) {
      const def =
        /^\s*(?:@\w+\s+)*(let|type|external|module|exception)\s+(?:(?:rec|type)\s+)?([a-zA-Z_]\w*)/.exec(
          code,
        );
      if (def)
        define(
          def[2],
          def[1] === "let"
            ? /=>/.test(code)
              ? "function"
              : "variable"
            : def[1] === "external"
              ? "function"
              : "type",
          def[0].length - def[2].length,
        );
      const ref = /^\s*(?:open!?|include|module\s+\w+\s*=)\s*([A-Z]\w*)/.exec(code);
      if (ref) link(ref[1], "unit", ref[0].length - ref[1].length);
      for (const m of code.matchAll(/(?<![\w.])([A-Z]\w*)\.\w+/g))
        if (!ref || ref[1] !== m[1]) link(m[1], "optional-unit", m.index);
      for (const m of code.matchAll(/@module\s*\(\s*"/g)) {
        const pos = m.index! + m[0].length - 1,
          v = literal(pos);
        if (v)
          link(
            v,
            v.startsWith(".") ? "path" : "external",
            pos,
            "import",
            /\.[cm]?js$/i.test(v) ? "javascript" : undefined,
          );
      }
    },
  }),
};
