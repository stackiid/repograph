import type { Profile } from "../profile";
export const clojureProfile: Profile = {
  id: "clojure",
  name: "Clojure",
  badge: "CLJ",
  extensions: [".clj", ".cljc", ".cljs", ".edn"],
  notes:
    "Namespace declarations, require and use vectors, load-file paths, functions and records. Reader conditionals and macros are approximate.",
  modulePaths: true,
  interpreter: "clojure",
  rules: () => ({
    comments: [";"],
    quotes: '"',
    keywords:
      "ns in-ns require import use load-file def defn defmacro defrecord defprotocol defmethod deftype let fn if do doseq for when cond true false nil as refer",
    scan({ code, link, define, namespace, state, literal }) {
      const name = /\(\s*ns\s+([\w.-]+)/.exec(code);
      if (name) {
        namespace(name[1]);
        define(name[1], "type");
      }
      for (const m of code.matchAll(
        /\((defn-?|defmacro|defprotocol|defmethod|defrecord|deftype|def)\s+([\w!?*+.-]+)/g,
      ))
        define(
          m[2],
          m[1] === "def" ? "variable" : /record|type|protocol/.test(m[1]) ? "type" : "function",
        );
      for (const m of code.matchAll(/\(load-file\s+"/g))
        link(literal(m.index! + m[0].indexOf('"')), "path", m.index);
      const start = /\(\s*:?(?:require|use)\s*/.exec(code);
      if (start || state.has("require")) {
        const offset = start ? start.index + start[0].length : 0;
        const body = code.slice(offset).split(")")[0];
        for (const m of body.matchAll(/(?:\[|'\s*|^)\s*([A-Za-z][\w.-]*)/g))
          link(m[1], "unit", offset + m.index!);
        if (code.slice(offset).includes(")")) state.delete("require");
        else state.set("require", "true");
      }
    },
  }),
};
