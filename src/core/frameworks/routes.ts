import type { Node } from "@babel/types";
import { nameOf } from "../parsers/javascript/visit";
import type { FrameworkContext } from "./context";
type Router = "React Router" | "Vue" | "Angular";
const packages = new Set(["react-router", "react-router-dom"]);
function property(node: Node, key: string) {
  if (node.type === "ObjectExpression")
    for (const p of node.properties)
      if (
        p.type === "ObjectProperty" &&
        !p.computed &&
        (p.key.type === "StringLiteral" ? p.key.value : nameOf(p.key)) === key
      )
        return p.value;
}
export function routeRules(ctx: FrameworkContext, uncertain: (node: Node, reason: string) => void) {
  const arrays = new WeakMap<Node, Router>();
  function route(node: Node, framework: Router, method: string) {
    const value = node.type === "JSXExpressionContainer" ? node.expression : node;
    if (value.type === "StringLiteral" && value.value)
      ctx.add(
        value,
        framework,
        "route",
        value.value,
        method,
        "Literal path on an imported router API. Nested paths are shown as declared.",
      );
    else
      uncertain(
        node,
        framework +
          " has a computed or empty route. The effective path needs runtime configuration.",
      );
  }
  function register(node: Node | undefined, framework: Router) {
    if (!node) return;
    if (node.type === "ArrayExpression") arrays.set(node, framework);
    else
      uncertain(
        node,
        framework +
          " uses indirect route configuration. Only inline literal route arrays are traversed.",
      );
  }
  return (node: Node, parents: readonly Node[]) => {
    const parent = parents[parents.length - 1];
    if (node.type === "CallExpression") {
      const api = ctx.resolve(node.callee, parents);
      if (!api) return;
      const input = node.arguments[0];
      if (
        packages.has(api.pkg) &&
        ["useRoutes", "createBrowserRouter", "createHashRouter", "createMemoryRouter"].includes(
          api.api,
        )
      )
        register(input, "React Router");
      if (api.pkg === "vue-router" && api.api === "createRouter" && input)
        register(property(input, "routes") ?? input, "Vue");
      if (api.pkg === "@angular/router" && api.api === "provideRouter") register(input, "Angular");
    }
    if (node.type === "ObjectExpression" && parent) {
      const framework = arrays.get(parent);
      if (framework) {
        const path = property(node, "path");
        if (path) route(path, framework, "router-config");
        register(property(node, "children"), framework);
      }
    }
    if (node.type === "JSXOpeningElement") {
      const api = ctx.resolve(node.name, parents);
      if (!api || !packages.has(api.pkg) || api.api !== "Route") return;
      for (const attr of node.attributes)
        if (attr.type === "JSXAttribute" && nameOf(attr.name) === "path" && attr.value)
          route(attr.value, "React Router", "route-element");
    }
  };
}
