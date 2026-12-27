import type { Profile } from "../profile";
export const tclProfile: Profile = {
  id: "tcl",
  name: "Tcl",
  badge: "TCL",
  extensions: [".tcl", ".tk", ".itcl"],
  notes:
    "Source paths, named packages and procedures. Substitution of variables and nested commands remains unresolved.",
  interpreter: "tclsh",
  rules: () => ({
    comments: [],
    lineComment: /^\s*#/,
    quotes: '"',
    keywords:
      "package provide require namespace eval proc variable set unset global local return source if elseif else foreach switch catch break continue expr puts while",
    scan({ code, namespace, link, literal, define }) {
      const path = /^\s*source\s+(?:-encoding\s+\S+\s+)?/.exec(code);
      if (path) {
        const at = path[0].length,
          rest = code.slice(at);
        const value =
          literal(at) || /^\{([^{}]+)\}/.exec(rest)?.[1] || /^[\w./-]+(?=\s|;|$)/.exec(rest)?.[0];
        if (value && !/[$\[]/.test(value)) link(value, "path", at);
        else link("<computed source>", "dynamic", at);
      }
      const pkg = /^\s*package\s+(provide|require)\s+(?:-exact\s+)?([\w:.-]+)/.exec(code);
      if (pkg) {
        if (pkg[1] === "provide") namespace(pkg[2]);
        else link(pkg[2], "namespace", code.indexOf(pkg[2]));
      }
      const d = /^\s*(proc|namespace\s+eval|variable)\s+([\w:]+)/.exec(code);
      if (d)
        define(
          d[2],
          d[1] === "proc" ? "function" : d[1] === "variable" ? "variable" : "type",
          d[0].length - d[2].length,
        );
    },
  }),
};
