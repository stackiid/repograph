import type { Profile } from "../profile";
export const rProfile: Profile = {
  id: "r",
  name: "R",
  badge: "R",
  extensions: [".r", ".rscript", ".rprofile"],
  notes:
    "Literal source calls and named functions. Search paths and working directory changes are not executed.",
  rules: () => ({
    comments: ["#"],
    keywords:
      "source library require function return TRUE FALSE NULL if else for in while break next print local setwd",
    scan({ code, literal, define, link }) {
      for (const m of code.matchAll(
        /(?:^|[;=\s(])(source|sys\.source|library|require)\s*\(\s*(?:file\s*=\s*)?("|[\w.]*)/g,
      )) {
        const v = m[2] === '"' ? literal(m.index! + m[0].indexOf('"')) : m[2];
        const pkg = /library|require/.test(m[1]);
        link(
          v || "computed file",
          pkg ? "external" : !v || m[2] !== '"' ? "dynamic" : "path",
          m.index,
        );
      }
      for (const m of code.matchAll(/([\w.]+)\s*(?:<-|=)\s*function\s*\(/g))
        define(m[1], "function");
    },
  }),
};
