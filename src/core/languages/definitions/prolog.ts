import type { Profile } from "../profile";
export const prologProfile: Profile = {
  id: "prolog",
  name: "Prolog",
  badge: "PRO",
  extensions: [".pro", ".prolog", ".plg"],
  notes:
    "Directives, consult lists, module declarations and named predicates. Ambiguous .pl files rely on syntax clues.",
  modulePaths: true,
  claims: { ".pl": /^\s*(?::-|[a-z]\w*\s*\([^\n)]*\)\s*(?::-|-->|\. *$))/m },
  interpreter: "swipl",
  rules: () => ({
    comments: ["%"],
    blocks: [["/*", "*/"]],
    keywords:
      "module use_module ensure_loaded consult include dynamic multifile library true false is fail not assert findall",
    scan({ code, define, link, namespace, literal, state }) {
      const decl = /^\s*:-\s*module\s*\(\s*([a-z]\w*)/.exec(code);
      if (decl) {
        namespace(decl[1]);
        define(decl[1], "type");
      }
      const includes = /^\s*:-\s*(?:(?:consult|include|use_module|ensure_loaded)\s*\(\s*|\[)/.exec(
        code,
      );
      if (includes) {
        const tail = code.slice(includes[0].length);
        if (/^library\s*\(/.test(tail)) link("library", "external");
        else
          for (const m of tail.matchAll(/(?:^|,)\s*("|[a-z][\w/]*)/g)) {
            const at = includes[0].length + m.index!;
            const v = m[1] === '"' ? literal(at + m[0].indexOf('"')) : m[1];
            link(v, m[1] === '"' ? "path" : "unit", at);
            if (!includes[0].endsWith("[")) break;
          }
      }
      const head = /^\s*([a-z]\w*)\s*(?:\([^)]*\))?\s*(?::-|\.|-->)/.exec(code);
      if (head && !state.has(head[1])) {
        define(head[1], "function");
        state.set(head[1], "defined");
      }
    },
  }),
};
