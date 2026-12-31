import { lexicalAliases } from "./aliases";
import type { Program, Node } from "@babel/types";
import type {
  SymbolDefinition,
  RawImportStatement,
  RawSymbolUsage,
} from "../../contracts/types";
import type { Observation } from "../adapterContract";
import {
  jsSpan,
  nameOf,
  visitTree,
  shadowKind,
  enclosingFunction,
} from "./visit";
export function jsObservations(
  program: Program,
  imports: RawImportStatement[],
  owners: WeakMap<Node, SymbolDefinition>,
  lines: string[],
) {
  const observations: Observation[] = [];
  const usages: RawSymbolUsage[] = [];
  const imported = new Set(
    imports
      .filter((i) => i.kind === "import")
      .flatMap((i) =>
        i.importedSymbols.filter((b) => !b.isTypeOnly).map((b) => b.local),
      ),
  );
  const aliases = lexicalAliases(imported, program);
  visitTree(program, aliases.collect);
  aliases.finish();
  visitTree(program, (n, parents) => {
    const parent = parents[parents.length - 1],
      holder = enclosingFunction(parents)?.holder;
    const ownerId = holder ? owners.get(holder)?.id : undefined;
    const details: Partial<Observation> = { ownerId };
    let kind: Observation["kind"],
      token: Node = n,
      name = "",
      qualifier = "";
    if (n.type === "CallExpression" || n.type === "OptionalCallExpression") {
      kind = "call";
      token = n.callee;
      if (token.type === "Import" || nameOf(token) === "require") return;
      if (
        token.type === "MemberExpression" ||
        token.type === "OptionalMemberExpression"
      ) {
        qualifier =
          token.object.type === "ThisExpression"
            ? "this"
            : nameOf(token.object);
        name = token.computed ? "" : nameOf(token.property);
        details.dynamic =
          token.computed ||
          !qualifier ||
          ["call", "apply", "bind"].includes(name) ||
          qualifier === "Reflect";
      } else name = nameOf(token);
      if (!name || name === "eval") details.dynamic = true;
      if (n.type === "OptionalCallExpression") {
        details.conditional = true;
        if (
          token.type !== "Identifier" &&
          !(qualifier && imported.has(qualifier))
        )
          details.dynamic = true;
      }
      if (token.type === "Identifier")
        Object.assign(
          details,
          aliases.resolve(name, parents, token.start ?? -1),
        );
      details.arguments = n.arguments.some((a) => a.type === "SpreadElement")
        ? []
        : n.arguments.map((a) => (a.type === "Identifier" ? a.name : ""));
      if (parent?.type === "VariableDeclarator")
        details.result = nameOf(parent.id);
      if (parent?.type === "AssignmentExpression" && parent.operator === "=")
        details.result = nameOf(parent.left);
      if (
        parent?.type === "ReturnStatement" ||
        parent?.type === "ArrowFunctionExpression"
      )
        details.returns = true;
    } else if (n.type === "JSXOpeningElement") {
      kind = "jsx";
      token = n.name;
      if (token.type === "JSXMemberExpression") {
        name = nameOf(token.property);
        qualifier = nameOf(token.object);
      } else name = nameOf(token);
      if (!/^[A-Z]/.test(qualifier || name)) return;
    } else if (
      n.type === "TSTypeReference" &&
      n.typeName.type === "Identifier"
    ) {
      kind = "type";
      token = n.typeName;
      name = n.typeName.name;
    } else if (
      n.type === "Identifier" &&
      parent &&
      (parent.type === "ReturnStatement" ||
        parent.type === "BinaryExpression" ||
        parent.type === "LogicalExpression" ||
        parent.type === "JSXExpressionContainer" ||
        (parent.type === "VariableDeclarator" && parent.init === n) ||
        (parent.type === "CallExpression" && parent.callee !== n) ||
        (parent.type === "ArrowFunctionExpression" && parent.body === n) ||
        (parent.type === "ObjectProperty" && parent.value === n) ||
        parent.type === "ExportDefaultDeclaration")
    ) {
      name = n.name;
      kind = "read";
    } else return;
    const key = qualifier || name;
    const shadow = shadowKind(key, parents);
    if (!details.via && shadow === "parameter")
      details.blocked =
        "A parameter can hold a callback or another runtime value.";
    else if (!details.via && aliases.hidesImport(key, parents))
      details.blocked = "A local declaration shadows the imported name.";
    else if (!details.via && aliases.isWritten(key, parents))
      details.blocked =
        "This binding is reassigned. The active value is unknown.";
    const pos = jsSpan(token);
    observations.push({
      kind,
      name: name || "<computed>",
      qualifier: qualifier || undefined,
      ...pos,
      ...details,
    });
    if (
      (kind === "call" || kind === "jsx") &&
      !details.dynamic &&
      !details.blocked &&
      imported.has(details.via ?? key)
    ) {
      usages.push({
        localName: details.via ?? key,
        usageKind:
          kind === "jsx"
            ? "jsx-reference"
            : /^use[A-Z0-9]/.test(key)
              ? "hook-usage"
              : "call-reference",
        ...pos,
        codeSnippet: (lines[pos.line - 1] ?? "").trim().slice(0, 180),
      });
    }
  });
  return { observations, usages };
}
