import type { Profile } from "../profile";
export const vbaProfile: Profile = {
  id: "vba",
  name: "VBA",
  badge: "VBA",
  extensions: [".bas", ".cls", ".frm", ".vba"],
  notes:
    "Exported VBA text modules and qualified calls. Binary Office containers are not executed or unpacked.",
  rules: () => ({
    comments: ["'"],
    quotes: '"',
    insensitive: true,
    keywords:
      "attribute vb_name sub function end dim as public private call new property get let set if then else for each in next option explicit byref byval integer string long",
    scan({ code, link, literal, define, namespace }) {
      if (/^\s*rem\b/i.test(code)) return;
      const mod = /^\s*Attribute\s+VB_Name\s*=\s*"/i.exec(code);
      if (mod) {
        const v = literal(mod[0].indexOf('"'));
        if (v) {
          namespace(v);
          define(v, "class", mod[0].indexOf('"') + 1);
        }
        return;
      }
      const d =
        /^\s*(?:(?:public|private|friend|static)\s+)*(Sub|Function|Property\s+(?:Get|Set|Let)|Type|Enum)\s+(\w+)/i.exec(
          code,
        );
      if (d) define(d[2], /type|enum/i.test(d[1]) ? "type" : "function");
      for (const m of code.matchAll(/\b(\w+)\.\w+|\bCall\s+(\w+)\b(?!\.)/gi))
        link(m[1] || m[2], "implicit", m.index);
    },
  }),
};
