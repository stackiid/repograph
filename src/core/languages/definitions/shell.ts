import type { LanguageId } from "../../contracts/types";
import type { Profile } from "../profile";
const interpreters = new Map<string, LanguageId>([
  ["python", "python"],
  ["python3", "python"],
  ["node", "javascript"],
  ["php", "php"],
  ["ruby", "ruby"],
  ["perl", "perl"],
  ["Rscript", "r"],
  ["lua", "lua"],
  ["pwsh", "powershell"],
  ["bash", "shell"],
  ["sh", "shell"],
  ["elixir", "elixir"],
]);
export const shellProfile: Profile = {
  id: "shell",
  name: "Bash / Shell",
  badge: "SH",
  extensions: [".sh", ".bash", ".ksh", ".zsh", ".dash"],
  notes: "Local dot and source statements. Shell expansion and PATH lookups are not evaluated.",
  rules: () => ({
    comments: ["#"],
    keywords:
      "source if fi then else case esac in for done do while function local return echo set export exit cd test",
    scan({ code, literal, define, link, interpreter }) {
      for (const m of code.matchAll(/(?:^|[;|&])\s*(?:exec\s+)?(\w+)\s+("|[^\s;|&]+)/g)) {
        const language = interpreters.get(m[1]) ?? interpreter(m[1]);
        if (!language) continue;
        const target = m[2] === '"' ? literal(m.index! + m[0].indexOf('"')) : m[2];
        if (!target || target.startsWith("-") || /[$\x60*]/.test(target)) continue;
        link(target, "path", m.index, "import", language);
      }
      for (const m of code.matchAll(/(?:^|[;|&])\s*(?:source|\.)\s+("|[^\s;|&]+)/g)) {
        const value = m[1].startsWith('"') ? literal(m.index! + m[0].indexOf('"')) : m[1];
        link(
          value || "computed source",
          !value || /[$\x60*]/.test(value) ? "dynamic" : "path",
          m.index,
        );
      }
      for (const m of code.matchAll(/(?:^|;)\s*(?:function\s+([\w-]+)|([\w-]+)\s*\(\s*\))/g))
        define(m[1] || m[2], "function");
    },
  }),
};
