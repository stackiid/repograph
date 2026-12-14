import type { Node } from "@babel/types";
import type { FrameworkContext } from "./context";
import type { FrameworkFinding } from "../contracts/types";
import { nameOf } from "../parsers/javascript/visit";

const conventions: Record<string, [FrameworkFinding["framework"], FrameworkFinding["role"]]> = {
  "next/navigation:useRouter": ["Next.js", "navigation"],
  "next/router:useRouter": ["Next.js", "navigation"],
  "next/navigation:redirect": ["Next.js", "navigation"],
  "next/navigation:usePathname": ["Next.js", "navigation"],
  "vue:defineComponent": ["Vue", "component"],
  "vue:provide": ["Vue", "provider"],
  "pinia:defineStore": ["Vue", "store"],
  "svelte/store:writable": ["Svelte", "store"],
  "svelte/store:readable": ["Svelte", "store"],
  "svelte/store:derived": ["Svelte", "store"],
  "@reduxjs/toolkit:configureStore": ["Redux", "store"],
};
export function importedApis(ctx: FrameworkContext, node: Node, parents: readonly Node[]) {
  if (node.type !== "CallExpression") return;
  const api = ctx.resolve(node.callee, parents);
  if (!api) return;
  const parent = parents[parents.length - 1];
  if (
    api.pkg === "@angular/core" &&
    parent?.type === "Decorator" &&
    ["Component", "Injectable"].includes(api.api)
  ) {
    const decl = parents[parents.length - 2];
    if (decl?.type === "ClassDeclaration")
      ctx.add(
        node,
        "Angular",
        api.api === "Component" ? "component" : "service",
        nameOf(decl.id) || api.api,
        "class-decorator",
        "Class decorated with @angular/core " + api.api + ".",
        api.api === "Injectable",
      );
  }
  const rule = conventions[api.pkg + ":" + api.api];
  if (!rule) return;
  const name = parent?.type === "VariableDeclarator" ? nameOf(parent.id) : "";
  ctx.add(
    node,
    rule[0],
    rule[1],
    name || api.api,
    "imported-api",
    "Calls " + api.api + " from " + api.pkg + ". This identifies syntax only.",
  );
}
