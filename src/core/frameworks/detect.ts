import { routeRules } from "./routes";
import type { Program, Node } from "@babel/types";
import type { RawImportStatement } from "../contracts/types";
import { visitTree } from "../parsers/javascript/visit";
import { frameworkContext } from "./context";
import { reactRules } from "./react";
import { importedApis } from "./importedApis";
export function detectFrameworks(
  program: Program,
  imports: RawImportStatement[],
  uncertain: (node: Node, reason: string) => void,
) {
  const ctx = frameworkContext(imports);
  if (!ctx.bindings.size) return [];
  const react = reactRules(ctx);
  const routes = routeRules(ctx, uncertain);
  visitTree(program, (node, parents) => {
    react(node, parents);
    routes(node, parents);
    importedApis(ctx, node, parents);
  });
  return ctx.findings;
}
