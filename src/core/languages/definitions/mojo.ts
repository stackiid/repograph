import type { Profile } from "../profile";
export const mojoProfile: Profile = {
  id: "mojo",
  name: "Mojo",
  badge: "MJO",
  extensions: [".mojo"],
  notes:
    "Imports, structs, functions and literal Python.import_module calls. Python packages outside the project are not loaded.",
  modulePaths: true,
  interpreter: "mojo",
  rules: () => ({
    comments: ["#"],
    blocks: [
      ['"""', '"""'],
      ["'''", "'''"],
    ],
    keywords:
      "import from as fn def struct trait alias var let return raises inout mut read owned if else for in while true false",
    scan({ code, link, define, literal }) {
      const decl = /^\s*(?:async\s+)?(def|fn|struct|trait|alias)\s+(\w+)/.exec(code);
      if (decl)
        define(
          decl[2],
          /def|fn/.test(decl[1]) ? "function" : decl[1] === "trait" ? "interface" : "class",
        );
      const src = /^\s*from\s+([\w.]+)\s+import\s+(\w+|\*)/.exec(code);
      const imports = src
        ? [src[1] === "." ? src[2] : src[1]]
        : (/^\s*import\s+(.+)/.exec(code)?.[1].split(",") ?? []);
      for (const item of imports) {
        const path = item.trim().split(/\s+/)[0].replace(/^\./, "").replace(/\./g, "/");
        if (path) link(path, "unit", code.indexOf(item));
      }
      for (const m of code.matchAll(/\bPython\.import_module\(\s*"/g)) {
        const target = literal(m.index! + m[0].indexOf('"'));
        if (/^\w+(?:\.\w+)*$/.test(target))
          link(target.replace(/\./g, "/") + ".py", "library", m.index, "import", "python");
      }
    },
  }),
};
