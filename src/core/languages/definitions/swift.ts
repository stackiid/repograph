import type { Profile } from "../profile";
export const swiftProfile: Profile = {
  id: "swift",
  name: "Swift",
  badge: "SW",
  extensions: [".swift"],
  notes:
    "Infers unique local constructors, calls and static members. Imported SDK modules and target membership need build information.",
  rules: () => ({
    comments: ["//"],
    blocks: [
      ["/*", "*/"],
      ['"""', '"""'],
    ],
    quotes: '"',
    keywords:
      "import struct class enum func let var in as public private internal final static return extension switch protocol actor async await throws true false guard if nil",
    scan({ code, link, define }) {
      for (const m of code.matchAll(/\bimport\s+([\w.]+)/g)) link(m[1], "external", m.index);
      for (const m of code.matchAll(/\b(func|class|struct|enum|protocol|actor|typealias)\s+(\w+)/g))
        define(m[2], m[1] === "func" ? "function" : m[1] === "protocol" ? "interface" : "class");
      for (const m of code.matchAll(/(?:^|[^\w.])([A-Za-z_]\w*)\s*(?=\(|\.)/g))
        link(m[1], "implicit", m.index);
    },
  }),
};
