import type { Profile } from "../profile";
export const scalaProfile: Profile = {
  id: "scala",
  name: "Scala",
  badge: "SC",
  extensions: [".scala", ".sc", ".sbt"],
  notes:
    "Package-qualified types, objects, methods and simple imports. Implicits and build-time packages can alter bindings.",
  rules: () => ({
    comments: ["//"],
    blocks: [
      ["/*", "*/"],
      ['"""', '"""'],
    ],
    keywords:
      "package import object case class trait enum def val var return given using implicit override extends with new match final sealed private lazy",
    scan({ code, define, link, namespace }) {
      const pkg = /\bpackage\s+([\w.]+)/.exec(code);
      if (pkg) namespace(pkg[1]);
      for (const m of code.matchAll(/\bimport\s+([\w.]+)(?:\{([^}]+)\}|(\*))?/g)) {
        const base = m[1].replace(/\.$/, "");
        if (m[2]) {
          for (const member of m[2].split(",")) {
            const v = member.trim().split(/\s+/)[0];
            if (v) link(base + "." + v, "module", m.index);
          }
        } else if (m[3] || base.endsWith("._"))
          link(base.replace(/\._$/, ""), "namespace", m.index);
        else link(base, "module", m.index);
      }
      for (const m of code.matchAll(/\b(class|object|trait|enum|def|val|var|type)\s+(\w+)/g))
        define(
          m[2],
          m[1] === "def"
            ? "function"
            : m[1] === "trait"
              ? "interface"
              : /val|var/.test(m[1])
                ? "variable"
                : "class",
        );
      for (const m of code.matchAll(/\b(?:new|extends)\s+([A-Z][\w.]*)/g))
        link(m[1], "implicit", m.index);
    },
  }),
};
