import type { Program } from "@babel/types";
import type { RawImportStatement } from "../contracts/types";
import { visitTree } from "../parsers/javascript/visit";
import { frameworkContext } from "./context";
import { reactRules } from "./react";
import { importedApis } from "./importedApis";
export function detectFrameworks(program: Program, imports: RawImportStatement[]) {
  const ctx = frameworkContext(imports);
  if (!ctx.bindings.size) return [];
  const react = reactRules(ctx);
  visitTree(program, (node, parents) => {
    react(node, parents);
    importedApis(ctx, node, parents);
  });
  return ctx.findings;
}
