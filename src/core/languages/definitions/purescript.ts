import type { Profile } from "../profile";
export const purescriptProfile: Profile = {
  id: "purescript",
  name: "PureScript",
  badge: "PUR",
  extensions: [".purs"],
  notes:
    "Declared modules, imports, aliases, data types and value definitions. Foreign values point to sibling JS files. Package paths may vary.",
  modulePaths: true,
  rules: () => ({
    comments: ["--"],
    blocks: [
      ["{-", "-}"],
      ['"""', '"""'],
    ],
    identifierQuote: true,
    keywords:
      "module where import qualified as hiding foreign data type class instance newtype derive infix if then else case of do ado let in forall true false",
    scan({ code, define, link, namespace, state, file }) {
      if (/^foreign\s+import\s+(?!data\b)[a-z_]/.test(code)) {
        const sibling = file.slice(file.lastIndexOf("/") + 1).replace(/\.purs$/i, ".js");
        link(sibling, "path", 0, "import", "javascript");
      }
      const mod = /^\s*module\s+([A-Z][\w'.]*)/.exec(code);
      if (mod) {
        namespace(mod[1]);
        define(mod[1], "type", mod[0].length - mod[1].length);
        return;
      }
      const imp = /^\s*import\s+([A-Z][\w'.]*)/.exec(code);
      if (imp) {
        link(imp[1], "unit", imp[0].length - imp[1].length);
        return;
      }
      const t = /^\s*(?:(?:foreign\s+import\s+)?(?:data|newtype|class|type))\s+([A-Z][\w']*)/.exec(
        code,
      );
      if (t) define(t[1], "type", t[0].length - t[1].length);
      const d = /^(?:foreign\s+import\s+)?([a-z_][\w']*)(?=\s|=)(?:\s+[\w']+)*\s*(?:::|=)/.exec(
        code,
      );
      if (d && !state.has(d[1])) {
        define(d[1], "function", d[0].indexOf(d[1]));
        state.set(d[1], "defined");
      }
    },
  }),
};
