import type { Profile } from "../profile";
export const haskellProfile: Profile = {
  id: "haskell",
  name: "Haskell",
  badge: "HS",
  extensions: [".hs", ".hs-boot", ".lhs"],
  notes:
    "Named modules, qualified imports, simple declarations and signatures. Package flags and generated modules are unknown.",
  modulePaths: true,
  interpreter: "runhaskell",
  rules: () => ({
    comments: ["--"],
    blocks: [["{-", "-}"]],
    quotes: '"',
    identifierQuote: true,
    keywords:
      "module where import qualified as hiding data type newtype class instance deriving let in do case of if then else infix foreign forall",
    scan({ code, namespace, define, link, state }) {
      const text = code.replace(/^>\s?/, "");
      const head = /^\s*module\s+([A-Z][\w'.]*)/.exec(text);
      if (head) {
        namespace(head[1]);
        define(head[1], "type");
      }
      const dep = /^\s*import\s+(?:safe\s+)?(?:qualified\s+)?(?:"\s*)?([A-Z][\w'.]*)/.exec(text);
      if (dep) link(dep[1], "unit", code.indexOf(dep[1]));
      const type = /^\s*(?:data|type|class|newtype)\s+([A-Z][\w']*)/.exec(text);
      if (type) define(type[1], "type");
      const fn = /^([a-z_][\w']*)\b[^=;]*?(?:::|=(?!=))/.exec(text);
      if (
        fn &&
        !/^(?:module|data|type|newtype|class|instance|import|infix|foreign)$/.test(fn[1]) &&
        !state.has(fn[1])
      ) {
        state.set(fn[1], "declared");
        define(fn[1], "function");
      }
    },
  }),
};
