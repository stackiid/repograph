import type { Profile } from "../profile";
export const matlabProfile: Profile = {
  id: "matlab",
  name: "MATLAB",
  badge: "MAT",
  extensions: [".m"],
  notes:
    "Function and class declarations and unique named calls. Matrix indexing, search paths and transposes can be ambiguous.",
  rules: () => ({
    comments: ["%"],
    blocks: [["%{", "%}"]],
    keywords:
      "function end classdef properties methods if for while else elseif return import run plot disp clear global switch case try catch",
    scan({ code, link, define, literal }) {
      const decl = /^\s*(function|classdef)\s+(?:(?:\[[^\]]*\]|\w+)\s*=\s*)?(\w+)/.exec(code);
      if (decl) {
        define(decl[2], decl[1] === "function" ? "function" : "class");
        return;
      }
      for (const m of code.matchAll(/\bimport\s+([\w.]+)/g))
        link(m[1].split(".").pop()!, "module", m.index);
      for (const m of code.matchAll(/\brun\s*\(?\s*"/g))
        link(literal(m.index! + m[0].indexOf('"')), "path", m.index);
      for (const m of code.matchAll(/\b([A-Za-z]\w*)\s*\(/g))
        if (m[1] !== "run") link(m[1], "implicit", m.index);
    },
  }),
};
