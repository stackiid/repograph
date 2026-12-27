import type { Profile } from "../profile";
export const adaProfile: Profile = {
  id: "ada",
  name: "Ada",
  badge: "ADA",
  extensions: [".ads", ".adb", ".ada"],
  notes:
    "With clauses, package specifications, bodies, procedures and functions. Local specs take precedence over corresponding bodies.",
  modulePaths: true,
  rules: () => ({
    comments: ["--"],
    quotes: '"',
    insensitive: true,
    keywords:
      "with use limited private package body is begin end function procedure return type record separate pragma generic in out constant loop if then else integer",
    scan({ code, link, namespace, define, state }) {
      const start = /^\s*(?:(?:private|limited)\s+)*with\s+/i.exec(code);
      if (start || state.has("with")) {
        const body = code.slice(start?.[0].length ?? 0);
        for (const item of body.split(";")[0].split(",")) {
          const dep = /^\s*([A-Za-z][\w.]*)\s*$/.exec(item);
          if (dep) link(dep[1], "unit", code.indexOf(dep[1]));
        }
        if (body.includes(";")) state.delete("with");
        else state.set("with", "yes");
      }
      const title = /^\s*package\s+(body\s+)?([\w.]+)/i.exec(code);
      if (title) {
        namespace(title[2]);
        define(title[2], "type");
        if (title[1]) link(title[2], "optional-unit");
      }
      for (const d of code.matchAll(/\b(procedure|function|type)\s+([a-z][\w.]*)/gi))
        define(d[2], d[1].toLowerCase() === "type" ? "type" : "function");
    },
  }),
};
