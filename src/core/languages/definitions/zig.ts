import type { Profile } from "../profile";
export const zigProfile: Profile = {
  id: "zig",
  name: "Zig",
  badge: "ZIG",
  extensions: [".zig", ".zig.zon"],
  notes: "Literal @import file references. Built-in and configured package names remain external.",
  rules: () => ({
    comments: ["//"],
    keywords:
      "pub fn const var struct union enum opaque error import export return if else switch test try catch defer comptime async await void u8 i32 bool",
    scan({ code, link, define, literal }) {
      for (const m of code.matchAll(/@import\s*\(\s*("?)/g)) {
        const v = m[1] ? literal(m.index! + m[0].indexOf('"')) : "";
        link(
          v || "computed import",
          !v ? "dynamic" : v.endsWith(".zig") ? "path" : "external",
          m.index,
        );
      }
      for (const m of code.matchAll(/\b(fn|const|var)\s+(\w+)/g))
        define(
          m[2],
          m[1] === "fn"
            ? "function"
            : /^\s*=\s*(?:struct|enum|union)\b/.test(code.slice(m.index! + m[0].length))
              ? "type"
              : "variable",
        );
    },
  }),
};
