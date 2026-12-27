import type { Profile } from "../profile";
export const fortranProfile: Profile = {
  id: "fortran",
  name: "Fortran",
  badge: "F90",
  extensions: [".f", ".f90", ".f95", ".f03", ".f08", ".for", ".f77", ".f18", ".ftn"],
  notes:
    "Modules, USE dependencies, literal INCLUDE files and routine definitions. Preprocessor configuration is unavailable.",
  modulePaths: true,
  rules: () => ({
    comments: ["!"],
    insensitive: true,
    keywords:
      "module program subroutine function use implicit none contains call end if then else do real type integer public private include result parameter only allocate return pure recursive",
    scan({ code, link, define, namespace, literal, file }) {
      if (/\.(?:f|for|ftn|f77)$/i.test(file) && /^[cC*]\s/.test(code)) return;
      const name = /^\s*(?:program|module(?!\s+(?:procedure|function|subroutine)\b))\s+(\w+)/i.exec(
        code,
      );
      if (name) {
        namespace(name[1]);
        define(name[1], "type");
      }
      for (const m of code.matchAll(
        /(?:^|;)\s*use\s*(?:,\s*(non_intrinsic|intrinsic)\s*)?(?:::\s*|\s+)(\w+)/gi,
      ))
        link(m[2], m[1]?.toLowerCase() === "intrinsic" ? "external" : "unit", m.index);
      const inc = /^\s*#?\s*include\s*"/i.exec(code);
      if (inc) link(literal(inc[0].indexOf('"')), "path");
      if (!/^\s*end\b/i.test(code)) {
        const d = /\b(subroutine|function)\s+(\w+)/i.exec(code);
        if (d) define(d[2], "function");
      }
    },
  }),
};
