import type { Profile } from "../profile";
export const vProfile: Profile = {
  id: "v",
  name: "V",
  badge: "V",
  extensions: [".v", ".vsh", ".vv"],
  notes:
    "Modules, imports, methods and structs. Multiple files that declare the same module can make a target ambiguous.",
  modulePaths: true,
  rules: () => ({
    comments: ["//"],
    blocks: [["/*", "*/"]],
    quotes: "'\"\x60",
    keywords:
      "module import as pub fn struct interface type enum mut const return if else for match or defer spawn in is true false none unsafe",
    scan({ code, namespace, link, define, state }) {
      const mod = /^\s*module\s+(\w+)/.exec(code);
      if (mod) namespace(mod[1]);
      if (/^\s*import\s*\(/.test(code)) {
        state.set("imports", "yes");
        return;
      }
      if (/^\s*\)/.test(code)) state.delete("imports");
      const m = (state.has("imports") ? /^\s*([\w.]+)/ : /^\s*import\s+([\w.]+)/).exec(code);
      if (m) link(m[1].split(".").pop()!, "unit", code.indexOf(m[1]));
      const d =
        /^\s*(?:pub\s+)?(fn|struct|interface|enum|type|const)\s+(?:\([^)]*\)\s*)?(\w+)/.exec(code);
      if (d)
        define(
          d[2],
          d[1] === "fn" ? "function" : d[1] === "const" ? "variable" : "type",
          d[0].length - d[2].length,
        );
    },
  }),
};
