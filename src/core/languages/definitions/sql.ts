import type { Profile } from "../profile";
export const sqlProfile: Profile = {
  id: "sql",
  name: "SQL",
  badge: "SQL",
  extensions: [".sql", ".ddl", ".psql", ".plsql", ".mysql", ".tsql"],
  notes:
    "Matches local SQL objects and literal table references. Runtime SQL and search paths are unknown.",
  rules: () => ({
    comments: ["--"],
    blocks: [["/*", "*/"]],
    quotes: "'",
    insensitive: true,
    keywords:
      "create or replace view table procedure function select from where left right inner outer join on group by update insert delete into values and as order with returning null primary key int varchar",
    scan({ code, define, link }) {
      const clean = (v: string) => v.replace(/["\x60\[\]]/g, "");
      for (const m of code.matchAll(
        /\bcreate\s+(?:or\s+replace\s+)?(?:temporary\s+|temp\s+)?(table|view|function|procedure|trigger)\s+(?:if\s+not\s+exists\s+)?([\w.$"\x60\[\]]+)/gi,
      )) {
        define(
          clean(m[2]),
          /function|procedure/i.test(m[1]) ? "function" : "type",
          m.index! + m[0].lastIndexOf(m[2]),
        );
      }
      for (const m of code.matchAll(
        /\b(?:from|join|update|into|references|call|exec(?:ute)?)\s+([\w.$"\x60\[\]]+)/gi,
      )) {
        if (!/^(?:set|cascade|no|restrict|select)$/i.test(m[1]))
          link(clean(m[1]), "symbol", m.index);
      }
    },
  }),
};
