import type { Profile } from "../profile";
export const elmProfile: Profile = {
  id: "elm",
  name: "Elm",
  badge: "ELM",
  extensions: [".elm"],
  notes:
    "Declared modules, aliases, exposed imports and top-level values. Package and source-directory configuration is inferred.",
  modulePaths: true,
  rules: () => ({
    comments: ["--"],
    blocks: [
      ["{-", "-}"],
      ['"""', '"""'],
    ],
    keywords: "module port exposing import as type alias if then else case of let in infix where",
    scan({ code, namespace, define, link }) {
      const mod = /^\s*(?:port\s+|effect\s+)?module\s+([\w.]+)/.exec(code);
      if (mod) {
        namespace(mod[1]);
        define(mod[1], "type");
      }
      const imp = /^\s*import\s+([A-Z][\w.]*)/.exec(code);
      if (imp) link(imp[1], "unit", imp.index);
      const type = /^type\s+(?:alias\s+)?(\w+)/.exec(code);
      if (type) define(type[1], "type");
      const d = /^([a-z]\w*)\b([^:=]*)=(?!=)/.exec(code);
      if (d && !/^(?:type|module|import)$/.test(d[1]))
        define(d[1], d[2].trim() ? "function" : "variable");
    },
  }),
};
