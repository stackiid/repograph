import type { Profile } from "../profile";
export const vhdlProfile: Profile = {
  id: "vhdl",
  name: "VHDL",
  badge: "VHD",
  extensions: [".vhd", ".vhdl"],
  notes:
    "Entities, package declarations, architectures and work library references. External libraries, configurations and elaboration are not evaluated.",
  rules: () => ({
    comments: ["--"],
    blocks: [["/*", "*/"]],
    quotes: '"',
    insensitive: true,
    keywords:
      "library use all package body entity architecture is of component generic port map in out inout signal constant variable type subtype function procedure return process begin end when then others if else elsif loop generate downto to work",
    scan({ code, link, define }) {
      const d =
        /^\s*(package(?!\s+body\b)|entity|architecture|function|procedure|type|subtype|signal|constant)\s+(\w+)(?![\w.])/i.exec(
          code,
        );
      if (d)
        define(
          d[2],
          /function|procedure/i.test(d[1])
            ? "function"
            : /signal|constant/i.test(d[1])
              ? "variable"
              : "type",
          d[0].length - d[2].length,
        );
      for (const m of code.matchAll(/\b(?:use|entity)\s+(\w+)\.(\w+)/gi))
        link(
          m[2],
          /^work$/i.test(m[1]) ? "symbol" : "external",
          m.index! + m[0].length - m[2].length,
        );
      const local = /^\s*(?:architecture\s+\w+\s+of|package\s+body)\s+(\w+)\s+is\b/i.exec(code);
      if (local) link(local[1], "symbol", local[0].lastIndexOf(local[1]));
      const instance = /^\s*\w+\s*:\s*(?:component\s+)?(\w+)\s+(?:port|generic)\s+map/i.exec(code);
      if (instance) link(instance[1], "implicit", code.indexOf(instance[1]));
    },
  }),
};
