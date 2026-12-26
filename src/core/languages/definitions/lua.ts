import type { Profile } from "../profile";
export const luaProfile: Profile = {
  id: "lua",
  name: "Lua",
  badge: "LUA",
  extensions: [".lua", ".luau"],
  notes: "Literal require, dofile and loadfile. Custom package searchers are not run.",
  rules: () => ({
    comments: ["--"],
    blocks: [
      ["--[[", "]]"],
      ["[[", "]]"],
    ],
    keywords:
      "local function return require dofile loadfile end for in do if then else elseif nil true false repeat until while and or not",
    scan({ code, define, link, literal }) {
      for (const m of code.matchAll(/\b(require|dofile|loadfile)\s*\(?\s*("?)/g)) {
        const v = m[2] ? literal(m.index! + m[0].indexOf('"')) : "";
        link(
          v ? (m[1] === "require" ? v.replace(/\./g, "/") : v) : "computed module",
          !v ? "dynamic" : m[1] === "require" ? "library" : "path",
          m.index,
        );
      }
      for (const m of code.matchAll(/\bfunction\s+(?:\w+[.:])*(\w+)|\b(\w+)\s*=\s*function\b/g))
        define(m[1] || m[2], "function");
    },
  }),
};
