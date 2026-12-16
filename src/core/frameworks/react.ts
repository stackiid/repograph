import type { Node } from "@babel/types";
import type { FrameworkContext } from "./context";
import { enclosingFunction, nameOf, shadowKind } from "../parsers/javascript/visit";

export function reactRules(ctx: FrameworkContext) {
  const contexts = new Set<string>();
  const react = [...ctx.bindings.values()].some((b) => b.pkg === "react");

  return (node: Node, parents: readonly Node[]) => {
    const parent = parents[parents.length - 1];
    if (node.type === "CallExpression") {
      const api = ctx.resolve(node.callee, parents);
      if (!api) return;
      if (api.pkg === "react") {
        if (/^use[A-Z]/.test(api.api)) {
          ctx.add(
            node,
            "React",
            "hook",
            api.api,
            "imported-hook",
            "Call to a hook imported from react.",
          );
          const holder = enclosingFunction(parents)?.holder;
          const name = holder && "id" in holder ? nameOf(holder.id) : "";
          if (holder && /^use[A-Z]/.test(name))
            ctx.add(
              holder,
              "React",
              "hook",
              name,
              "custom-hook",
              "Hook-named function calls an imported React hook.",
              true,
            );
        }
        if (api.api === "createContext" && parent?.type === "VariableDeclarator")
          contexts.add(nameOf(parent.id));
      }
    }
    if (node.type !== "JSXOpeningElement" && node.type !== "JSXFragment") return;
    if (react) {
      const holder = enclosingFunction(parents)?.holder;
      const name = holder && "id" in holder ? nameOf(holder.id) : "";
      if (holder && /^[A-Z]/.test(name))
        ctx.add(
          holder,
          "React",
          "component",
          name,
          "jsx-function",
          "A capitalized function contains JSX and this module imports React.",
          true,
        );
    }
    if (node.type !== "JSXOpeningElement") return;
    if (node.name.type === "JSXMemberExpression" && node.name.property.name === "Provider") {
      const key = nameOf(node.name.object);
      if (contexts.has(key) && !shadowKind(key, parents))
        ctx.add(
          node,
          "React",
          "provider",
          key + ".Provider",
          "context-provider",
          "Provider element uses a local createContext binding.",
        );
    }
  };
}
