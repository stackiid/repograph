import type { Profile } from "../profile";
export const abapProfile: Profile = {
  id: "abap",
  name: "ABAP",
  badge: "ABP",
  extensions: [".abap"],
  notes:
    "Reports, includes, named classes, methods and forms. Runtime program names and external SAP objects stay outside the local graph.",
  modulePaths: true,
  rules: () => ({
    comments: ['"'],
    lineComment: /^\*/,
    quotes: "'\x60",
    insensitive: true,
    keywords:
      "report program include class interface methods method form function data types endclass endmethod endform perform call write if else endif select from into table definition implementation public section private protected loop endloop",
    scan({ code, namespace, link, define }) {
      const pkg = /^\s*(?:report|program)\s+([\w/]+)/i.exec(code);
      if (pkg) namespace(pkg[1]);
      for (const m of code.matchAll(
        /(?:^|\.)\s*(?:include\s+(?!type\b|structure\b)|submit\s+|perform\s+\w+\s+in\s+program\s+)([\w/]+)/gi,
      ))
        link(m[1], "unit", m.index! + m[0].length - m[1].length);
      const d = /^\s*(class|interface|method|form|function|data|types)\s+([\w/]+)/i.exec(code);
      if (d)
        define(
          d[2],
          /^class$/i.test(d[1])
            ? "class"
            : /types|interface/i.test(d[1])
              ? "type"
              : /data/i.test(d[1])
                ? "variable"
                : "function",
          d[0].length - d[2].length,
        );
      for (const m of code.matchAll(/([\w/]+)=>\w+/g)) link(m[1], "implicit", m.index);
    },
  }),
};
