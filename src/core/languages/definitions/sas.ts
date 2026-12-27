import type { Profile } from "../profile";
export const sasProfile: Profile = {
  id: "sas",
  name: "SAS",
  badge: "SAS",
  extensions: [".sas"],
  notes:
    "Literal %include paths, macro definitions and calls, DATA and SET references. Macro expansion, library mappings and filerefs can be unresolved.",
  rules: () => ({
    comments: [],
    blocks: [
      ["/*", "*/"],
      ["%*", ";"],
    ],
    lineComment: /^\s*\*[^;]*;\s*$/,
    insensitive: true,
    keywords:
      "macro mend include let do end data input set output merge proc sql run quit select where from if then else keep drop retain array length format options put",
    scan({ code, link, define, literal }) {
      for (const m of code.matchAll(/%(?:include|inc)\s+"/gi)) {
        const at = m.index! + m[0].indexOf('"'),
          value = literal(at);
        if (!value || /[&%]/.test(value)) link("<macro path>", "dynamic", at);
        else link(value, "path", at);
      }
      for (const d of code.matchAll(/(?:^|;)\s*(%macro|data)\s+([\w.]+)/gi))
        define(
          d[2],
          d[1][0] === "%" ? "function" : "variable",
          d.index! + d[0].length - d[2].length,
        );
      for (const m of code.matchAll(/(?:^|;)\s*(?:set|merge)\s+([\w.]+)|%(\w+)\s*\(/gi))
        link(m[1] || m[2], "implicit", m.index);
    },
  }),
};
