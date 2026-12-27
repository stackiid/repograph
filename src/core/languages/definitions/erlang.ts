import type { Profile } from "../profile";
export const erlangProfile: Profile = {
  id: "erlang",
  name: "Erlang",
  badge: "ERL",
  extensions: [".erl", ".hrl", ".escript"],
  notes:
    "Named modules, remote calls, imports and local header includes. External OTP libraries and macros may stay unresolved.",
  modulePaths: true,
  interpreter: "escript",
  rules: () => ({
    comments: ["%"],
    keywords:
      "module import export include include_lib record define case of when receive fun end try catch begin after andalso orelse if true false",
    scan({ code, define, link, namespace, literal, state }) {
      const decl = /^\s*-(module|record)\s*\(\s*([a-z][\w@]*)/.exec(code);
      if (decl) {
        if (decl[1] === "module") namespace(decl[2]);
        define(decl[2], "type");
      }
      const imp = /^\s*-import\s*\(\s*(\w+)/.exec(code);
      if (imp) link(imp[1], "unit", imp.index);
      const inc = /^\s*-(include(?:_lib)?)\s*\(\s*"/.exec(code);
      if (inc) link(literal(inc[0].indexOf('"')), inc[1] === "include" ? "path" : "library");
      for (const m of code.matchAll(/\b([a-z][\w@]*):[a-z][\w@]*\s*\(/g))
        link(m[1], "unit", m.index);
      const fn = /^\s*([a-z][\w@]*)\s*\([^)]*\)\s*(?:when\b.*)?->/.exec(code);
      if (fn && !state.has(fn[1])) {
        define(fn[1], "function");
        state.set(fn[1], "yes");
      }
    },
  }),
};
