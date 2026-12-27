import type { Profile } from "../profile";
export const starlarkProfile: Profile = {
  id: "starlark",
  name: "Starlark",
  badge: "BZL",
  extensions: [".bzl", ".star", ".bazel"],
  notes:
    "Local load paths and Bazel labels, rules and function declarations. External repositories and generated targets are not evaluated.",
  filenames: ["BUILD", "WORKSPACE", "BUILD.bazel", "WORKSPACE.bazel", "MODULE.bazel"],
  rules: () => ({
    comments: ["#"],
    blocks: [
      ['"""', '"""'],
      ["'''", "'''"],
    ],
    keywords:
      "load def for in if else elif return and or not pass break continue True False None rule provider struct native attr fail",
    scan({ code, link, define, literal, state }) {
      const fn = /^\s*def\s+(\w+)/.exec(code);
      if (fn) define(fn[1], "function", fn[0].length - fn[1].length);
      const variable = /^(\w+)\s*=(?!=)/.exec(code);
      if (variable) define(variable[1], "variable", 0);
      const head = state.has("load") ? /^\s*/.exec(code) : /^\s*load\s*\(\s*/.exec(code);
      if (!head) return;
      if (head[0].length === code.length) {
        state.set("load", "pending");
        return;
      }
      state.delete("load");
      const pos = head[0].length,
        v = literal(pos);
      if (!v) link("<computed load>", "dynamic", pos);
      else if (v.startsWith("@")) link(v, "external", pos);
      else if (v.startsWith("//") && v.split(/[/:]/).includes(".."))
        link("<invalid bazel label>", "dynamic", pos);
      else if (v.startsWith("//"))
        link(v.slice(2).replace(/^:/, "").replace(":", "/"), "root", pos);
      else link(v.replace(/^:/, ""), "path", pos);
    },
  }),
};
