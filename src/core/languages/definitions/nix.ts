import type { Profile } from "../profile";
export const nixProfile: Profile = {
  id: "nix",
  name: "Nix",
  badge: "NIX",
  extensions: [".nix"],
  notes:
    "Local import and callPackage paths including default.nix. Evaluation, flakes and store expansion are skipped.",
  rules: () => ({
    comments: ["#"],
    blocks: [
      ["/*", "*/"],
      ["''", "''"],
    ],
    quotes: '"',
    keywords: "import inherit let in rec with if then else true false null assert builtins or",
    scan({ code, link, define }) {
      for (const m of code.matchAll(/\b(?:import|callPackage)\s+([^\s;)]*)/g)) {
        const v = m[1];
        link(
          v || "computed module",
          v.startsWith("<")
            ? "external"
            : /^\.\.?\//.test(v) && !v.includes("$")
              ? "path"
              : "dynamic",
          m.index,
        );
      }
      for (const m of code.matchAll(/(?:^|[{;\s])([\w-]+)\s*=(?!=)/g))
        define(
          m[1],
          /^\s*[\w-]+\s*:/.test(code.slice(m.index! + m[0].length)) ? "function" : "variable",
        );
    },
  }),
};
