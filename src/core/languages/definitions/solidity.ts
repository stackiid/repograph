import type { Profile } from "../profile";
export const solidityProfile: Profile = {
  id: "solidity",
  name: "Solidity",
  badge: "SOL",
  extensions: [".sol"],
  notes:
    "Literal local imports, contracts, events and function names. Package remapping and generated artifacts require build context.",
  rules: () => ({
    comments: ["//"],
    blocks: [["/*", "*/"]],
    keywords:
      "pragma solidity contract abstract interface library struct enum import as from function public private payable external returns view pure emit event modifier constructor memory storage internal is override return",
    scan({ code, link, define, literal, state }) {
      for (const m of code.matchAll(/\bimport\b|"|;/g)) {
        if (m[0] === "import") state.set("import", "yes");
        else if (state.has("import") && m[0] === '"') {
          const v = literal(m.index!);
          link(v, v.startsWith(".") ? "path" : "library", m.index);
          state.delete("import");
        } else if (m[0] === ";") state.delete("import");
      }
      for (const m of code.matchAll(
        /\b(contract|interface|library|struct|enum|function|event|modifier|error)\s+(\w+)/g,
      ))
        define(
          m[2],
          m[1] === "function"
            ? "function"
            : m[1] === "interface"
              ? "interface"
              : m[1] === "contract"
                ? "class"
                : "type",
          m.index! + m[0].lastIndexOf(m[2]),
        );
    },
  }),
};
