import type { Node } from "@babel/types";
import type { FrameworkContext } from "./context";
import { enclosingFunction, nameOf, shadowKind } from "../parsers/javascript/visit";
const routers = new Set(["react-router", "react-router-dom"]);
export function reactRules(ctx: FrameworkContext) {
  const contexts = new Set<string>();
  const react = [...ctx.bindings.values()].some((b) => b.pkg === "react");
  const routerArrays = new WeakSet<Node>();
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
      if (
        routers.has(api.pkg) &&
        ["createBrowserRouter", "createHashRouter", "useRoutes", "createMemoryRouter"].includes(
          api.api,
        ) &&
        node.arguments[0]?.type === "ArrayExpression"
      )
        routerArrays.add(node.arguments[0]);
    }
    if (node.type === "ObjectExpression" && parent && routerArrays.has(parent)) {
      for (const p of node.properties)
        if (
          p.type === "ObjectProperty" &&
          !p.computed &&
          nameOf(p.key) === "path" &&
          p.value.type === "StringLiteral"
        )
          ctx.add(
            p,
            "React Router",
            "route",
            p.value.value,
            "router-config",
            "Literal path in an imported router's route array.",
          );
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
    const api = ctx.resolve(node.name, parents);
    if (api && routers.has(api.pkg) && api.api === "Route") {
      for (const attr of node.attributes)
        if (
          attr.type === "JSXAttribute" &&
          nameOf(attr.name) === "path" &&
          attr.value?.type === "StringLiteral"
        )
          ctx.add(
            attr,
            "React Router",
            "route",
            attr.value.value,
            "route-element",
            "Literal path on a Route imported from " + api.pkg + ".",
          );
    }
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
