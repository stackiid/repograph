import type { Profile } from "../profile";
export const powershellProfile: Profile = {
  id: "powershell",
  name: "PowerShell",
  badge: "PS",
  extensions: [".ps1", ".psm1", ".psd1"],
  notes:
    "Dot sourcing, literal modules and PSScriptRoot references. No profile or command execution.",
  rules: () => ({
    comments: ["#"],
    blocks: [["<#", "#>"]],
    insensitive: true,
    keywords:
      "function filter param class process foreach if else return import-module using module new-object write-output begin end try catch",
    scan({ code, link, literal, define }) {
      const m = /^\s*(\.|Import-Module|using\s+module)\s+(?:-Name\s+)?("|[^\s;]+)/i.exec(code);
      if (m) {
        const path = (m[2] === '"' ? literal(m[0].indexOf('"')) : m[2]).replace(
          /^\$PSScriptRoot[\\/]/i,
          "./",
        );
        link(
          path || "computed path",
          !path || path.includes("$")
            ? "dynamic"
            : m[1] === "." || /[\\/]/.test(path)
              ? "path"
              : "library",
          m.index,
        );
      }
      for (const d of code.matchAll(/\b(function|filter|class|enum)\s+(?:\w+:)?([\w-]+)/gi))
        define(d[2], /class/i.test(d[1]) ? "class" : "function");
    },
  }),
};
