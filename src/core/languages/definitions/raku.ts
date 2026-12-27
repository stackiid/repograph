import type { Profile } from "../profile";
export const rakuProfile: Profile = {
  id: "raku",
  name: "Raku",
  badge: "RAK",
  extensions: [".raku", ".rakumod", ".rakutest", ".p6", ".pm6", ".t6"],
  notes:
    "Unit packages, named imports, subroutines and methods. Runtime loading, version selectors and custom module repositories may change resolution.",
  modulePaths: true,
  interpreter: "raku",
  rules: () => ({
    comments: ["#"],
    blocks: [["#\x60(", ")"]],
    lineComment: /^=(?:head\d|for|item)\b/,
    keywords:
      "unit use need require no module role class grammar package our my has multi proto sub method submethod token rule regex is does export returns return given when default say if else elsif unless for loop while True False Nil",
    scan({ code, namespace, define, link, literal }) {
      const mod =
        /^\s*(?:unit\s+)?(?:class|module|role|grammar|package)\s+([\w-]+(?:::[\w-]+)*)/.exec(code);
      if (mod) {
        namespace(mod[1]);
        define(mod[1], "type", mod[0].length - mod[1].length);
      }
      const d =
        /^\s*(?:(?:our|my|multi|proto)\s+)*(sub|method|submethod|token|rule|regex)\s+([\w!-]+)/.exec(
          code,
        );
      if (d)
        define(d[2], d[1].includes("method") ? "method" : "function", d[0].length - d[2].length);
      for (const m of code.matchAll(/(?:^|;)\s*(?:use|need|require)\s+("|[\w-]+(?:::[\w-]+)*)/g)) {
        const at = m.index! + m[0].length - m[1].length;
        if (m[1] === '"') {
          const v = literal(at);
          if (v) link(v, v.includes("$") ? "dynamic" : "path", at);
        } else if (!/^(?:lib|v6|strict|warnings|MONKEY|experimental)$/.test(m[1]))
          link(m[1], "unit", at);
      }
    },
  }),
};
