import type { Profile } from "../profile";
export const delphiProfile: Profile = {
  id: "delphi",
  name: "Delphi",
  badge: "PAS",
  extensions: [".pas", ".dpr", ".dpk", ".pp"],
  notes:
    "Case-insensitive units, multiline uses lists, literal paths and routine declarations. Build-specific search paths may differ.",
  modulePaths: true,
  rules: () => ({
    comments: ["//"],
    blocks: [
      ["(*", "*)"],
      ["{", "}"],
    ],
    insensitive: true,
    keywords:
      "program unit library uses interface implementation type record class procedure function var begin end const constructor destructor override inherited property private public in",
    scan({ code, define, link, literal, namespace, state }) {
      const title = /^\s*(?:unit|program|library|package)\s+([\w.]+)/i.exec(code);
      if (title) {
        namespace(title[1]);
        define(title[1], "type");
      }
      const start = /\b(?:uses|contains|requires)\b/i.exec(code);
      if (start || state.has("uses")) {
        const from = start ? start.index + start[0].length : 0;
        const body = code.slice(from).split(";")[0];
        for (const m of body.matchAll(/(?:^|,)\s*([\w.]+)(?:\s+in\s+("))?/gi)) {
          const at = from + m.index!;
          if (m[2]) link(literal(at + m[0].indexOf('"')), "path", at);
          else link(m[1], "unit", at);
        }
        if (code.slice(from).includes(";")) state.delete("uses");
        else state.set("uses", "yes");
      }
      const type = /\b(\w+)\s*=\s*(?:class|record|interface)\b/i.exec(code);
      if (type) define(type[1], "class");
      for (const m of code.matchAll(/\b(?:procedure|function|constructor|destructor)\s+([\w.]+)/gi))
        define(m[1], "function");
    },
  }),
};
