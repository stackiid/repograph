import type { Profile } from "../profile";
export const awkProfile: Profile = {
  id: "awk",
  name: "AWK",
  badge: "AWK",
  extensions: [".awk", ".gawk"],
  notes:
    "GNU AWK literal includes, extension loads and function definitions. External AWKPATH settings and runtime commands are not evaluated.",
  interpreter: "awk",
  rules: () => ({
    comments: ["#"],
    quotes: '"',
    keywords:
      "BEGIN END BEGINFILE ENDFILE function func if else while for in do next nextfile delete getline print printf exit return break continue include load",
    scan({ code, link, literal, define }) {
      const match = /^\s*@(include|load)\s+"/.exec(code);
      if (match) {
        const at = match[0].indexOf('"'),
          path = literal(at);
        if (path) link(path, match[1] === "load" ? "external" : "library", at);
      }
      const d = /^\s*(?:function|func)\s+(\w+)\s*\(/.exec(code);
      if (d) define(d[1], "function", d[0].lastIndexOf(d[1]));
    },
  }),
};
