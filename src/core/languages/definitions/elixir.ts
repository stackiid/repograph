import type { Profile } from "../profile";
export const elixirProfile: Profile = {
  id: "elixir",
  name: "Elixir",
  badge: "EX",
  extensions: [".ex", ".exs"],
  notes:
    "Declared modules and simple aliases, imports, calls and Code.require_file. No macro expansion or Mix execution.",
  rules: () => ({
    comments: ["#"],
    blocks: [['"""', '"""']],
    keywords:
      "defmodule def defp defmacro defimpl defprotocol alias use import require do end fn case cond else if when in true nil false quote raise",
    scan({ code, define, namespace, link, literal }) {
      for (const m of code.matchAll(/\b(defmodule|defprotocol|defmacro|defp|def)\s+([\w.?!]+)/g)) {
        if (m[1] === "defmodule") namespace(m[2]);
        define(m[2], /module|protocol/.test(m[1]) ? "class" : "function");
      }
      for (const m of code.matchAll(/\b(?:alias|import|use|require)\s+([A-Z][\w.]*)/g))
        link(m[1], "module", m.index);
      for (const m of code.matchAll(/\bCode\.(?:require_file|compile_file)\s*\(?\s*"/g))
        link(literal(m.index! + m[0].indexOf('"')), "path", m.index);
      for (const m of code.matchAll(/\b([A-Z]\w*(?:\.[A-Z]\w*)*)\.[a-z_]\w*/g))
        link(m[1], "implicit", m.index);
    },
  }),
};
