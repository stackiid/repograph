import type { Profile } from "../profile";
export const smlProfile: Profile = {
  id: "sml",
  name: "Standard ML",
  badge: "SML",
  extensions: [".sml", ".sig", ".fun"],
  notes:
    "Local use paths, named structures and signatures, functions and open declarations. Build manifests and opaque functors can affect binding.",
  claims: {
    ".ml":
      /^\s*(?:structure\s+[A-Z]\w*\s*(?::>?\s*\w+\s*)?=\s*struct\b|signature\s+[A-Z]\w*\s*=\s*sig\b)/m,
  },
  interpreter: "sml",
  rules: () => ({
    comments: [],
    blocks: [["(*", "*)"]],
    quotes: '"',
    identifierQuote: true,
    keywords:
      "use structure signature functor open include struct sig fun fn type datatype val and rec exception let in end local where sharing infix case of if then else handle raise",
    scan({ code, define, link, literal }) {
      const d =
        /^\s*(structure|signature|functor|fun|val|type|datatype|exception|and)\s+(?:rec\s+)?([\w']+)/.exec(
          code,
        );
      if (d)
        define(
          d[2],
          d[1] === "val" ? "variable" : /^(?:fun|and|functor)$/.test(d[1]) ? "function" : "type",
          d[0].length - d[2].length,
        );
      const load = /^\s*(?:val\s+_\s*=\s*)?use\s*/.exec(code);
      if (load && /^\s*(?:val\s+_\s*=\s*)?use\b/.test(code)) {
        const v = literal(load[0].length);
        link(v || "<computed use>", v ? "path" : "dynamic", load[0].length);
      }
      const opened = /^\s*open\s+([^;]+)/.exec(code);
      if (opened)
        for (const m of opened[1].matchAll(/[\w']+(?:\.[\w']+)*/g))
          link(m[0].split(".")[0], "module", opened[0].length - opened[1].length + m.index!);
      for (const m of code.matchAll(
        /(?:\b(?:structure|functor)\s+\w+\s*:\s*>?\s*|^\s*include\s+)([A-Z][\w']*)/g,
      ))
        link(m[1], "module", m.index);
      for (const m of code.matchAll(/(?<![\w.])([A-Z][\w']*)\.[a-zA-Z_]\w*/g))
        link(m[1], "implicit", m.index);
    },
  }),
};
