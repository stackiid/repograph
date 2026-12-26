import type { Rules } from "./profile";
export const cFamily: () => Rules = () => ({
  comments: ["//"],
  blocks: [["/*", "*/"]],
  keywords:
    "define include ifdef ifndef endif pragma static double int long const unsigned typedef char float auto return for if else struct sizeof while class namespace public protected private template include void enum bool using",
  scan({ code, link, define, literal }) {
    const inc = /^\s*#\s*include\s*(?:"|<([^>]+)>)/.exec(code);
    if (inc) link(inc[1] || literal(inc[0].indexOf('"')), inc[1] ? "library" : "path", inc.index);
    else if (/^\s*#\s*include\b/.test(code)) link("computed include", "dynamic");
    for (const m of code.matchAll(
      /\b(?:struct|class|enum|union|namespace|#define)\s+([A-Za-z_]\w*)/g,
    ))
      define(m[1], "type");
    for (const m of code.matchAll(
      /(?:^|[;{}:])\s*(?!return\b|if\b|for\b|while\b|switch\b)(?:[\w:<>]+[ \t*&]+){1,8}([A-Za-z_]\w*)\s*\([^;{}]*\)\s*(?:const\s*)?(?=[{;]|$)/g,
    ))
      define(m[1], "function", m.index! + m[0].indexOf(m[1]));
  },
});
