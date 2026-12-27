import type { Profile } from "../profile";
export const nimProfile: Profile = {
  id: "nim",
  name: "Nim",
  badge: "NIM",
  extensions: [".nim", ".nims", ".nimble"],
  notes:
    "Local imports, from, include, grouped paths and proc declarations. Macros and package paths can affect runtime resolution.",
  modulePaths: true,
  moduleCase: "lower",
  rules: () => ({
    comments: ["#"],
    blocks: [
      ["#[", "]#"],
      ['"""', '"""'],
    ],
    quotes: '"',
    keywords:
      "import from include export as proc func method converter iterator template macro type object enum let var const if else when for in case of return result echo",
    scan({ code, link, define, literal }) {
      const d =
        /^\s*(proc|func|method|iterator|converter|macro|template|type|var|let|const)\s+(\w+)/.exec(
          code,
        );
      if (d)
        define(
          d[2],
          d[1] === "type" ? "type" : /let|var|const/.test(d[1]) ? "variable" : "function",
        );
      const imp = /^\s*(import|from|include)\s+/.exec(code);
      if (!imp) return;
      const base = imp[0].length;
      const body = code.slice(base).split(/\s+(?:import|except)\b/)[0];
      const send = (v: string, at: number) => {
        if (v)
          link(
            v,
            v.startsWith("std/")
              ? "external"
              : v.startsWith(".") || v.endsWith(".nim")
                ? "path"
                : "unit",
            at,
          );
      };
      for (const m of body.matchAll(/(?:^|,)\s*("|[\w./]+)(?:\[([^\]]+)\])?/g)) {
        const at = base + m.index!;
        if (m[2]) for (const sub of m[2].split(",")) send(m[1] + sub.trim(), at);
        else send(m[1] === '"' ? literal(at + m[0].indexOf('"')) : m[1], at);
      }
    },
  }),
};
