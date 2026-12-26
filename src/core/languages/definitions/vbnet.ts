import type { Profile } from "../profile";
export const vbnetProfile: Profile = {
  id: "vbnet",
  name: "Visual Basic .NET",
  badge: "VB",
  extensions: [".vb", ".vbnet"],
  notes:
    "Imports, namespaces and new type references. Project-level implicit imports may be missing.",
  rules: () => ({
    comments: ["'"],
    quotes: '"',
    insensitive: true,
    keywords:
      "imports namespace end class public private friend module new function sub return as dim shared property structure interface if then else next for byval string integer",
    scan({ code, link, namespace, define }) {
      if (/^\s*rem\b/i.test(code)) return;
      const ns = /^\s*Namespace\s+([\w.]+)/i.exec(code);
      if (ns) namespace(ns[1]);
      const m = /^\s*Imports\s+(?:\w+\s*=\s*)?([\w.]+)/i.exec(code);
      if (m) link(m[1], "namespace", m.index);
      for (const u of code.matchAll(/\bNew\s+([\w.]+)/gi)) link(u[1], "implicit", u.index);
      const d =
        /^\s*(?:(?:public|private|friend|shared|protected|partial|overrides|async|default)\s+)*(Class|Module|Structure|Interface|Enum|Sub|Function|Property)\s+(\w+)/i.exec(
          code,
        );
      if (d) define(d[2], /sub|function/i.test(d[1]) ? "function" : "class");
    },
  }),
};
