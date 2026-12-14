import { parse, type ParserPlugin } from "@babel/parser";
import type {
  DiagnosticItem,
  LanguageId,
  NodeCategory,
  RawImportStatement,
  RawSymbolUsage,
  SymbolDefinition,
} from "../contracts/types";
import type { ParsedFileResult, ParserAdapter } from "./adapterContract";

type AstNode = Record<string, unknown>;

function isAstNode(val: unknown): val is AstNode {
  return Boolean(val) && typeof val === "object" && typeof (val as AstNode).type === "string";
}

function walkAst(root: unknown, visitor: (node: AstNode, parent: AstNode | null) => void): void {
  const visited = new WeakSet<object>();

  function visit(node: unknown, parent: AstNode | null): void {
    if (!node || typeof node !== "object") return;
    if (visited.has(node)) return;
    visited.add(node);

    if (Array.isArray(node)) {
      for (const child of node) {
        visit(child, parent);
      }
      return;
    }

    if (!isAstNode(node)) return;

    visitor(node, parent);

    for (const key of Object.keys(node)) {
      if (
        key === "loc" ||
        key === "comments" ||
        key === "leadingComments" ||
        key === "trailingComments" ||
        key === "tokens"
      ) {
        continue;
      }
      const prop = node[key];
      if (prop && typeof prop === "object") {
        visit(prop, node);
      }
    }
  }

  visit(root, null);
}

function getLoc(node: AstNode): { line: number; column: number; endLine?: number } {
  const loc = node.loc as
    | { start?: { line?: number; column?: number }; end?: { line?: number } }
    | undefined;
  if (loc?.start?.line === undefined || loc.start.column === undefined)
    throw new Error("Missing AST source location.");
  return {
    line: loc.start.line,
    column: loc.start.column + 1,
    endLine: loc?.end?.line,
  };
}

function getLineSnippet(lines: string[], line: number): string {
  const raw = lines[line - 1] ?? "";
  return raw.trim().slice(0, 180);
}

function classifyJsSymbolKind(
  name: string,
  containsJsx: boolean,
  defaultKind: SymbolDefinition["kind"],
): SymbolDefinition["kind"] {
  if (/^use[A-Z0-9]/.test(name)) return "hook";
  if (/^[A-Z]/.test(name) && containsJsx) return "component";
  return defaultKind;
}

function subtreeHasJsx(node: unknown): boolean {
  let found = false;
  walkAst(node, (n) => {
    if (n.type === "JSXElement" || n.type === "JSXFragment") {
      found = true;
    }
  });
  return found;
}

export const babelJsTsAdapter: ParserAdapter = {
  id: "babel-js-ts",
  displayName: "Babel JavaScript / TypeScript AST Adapter",
  limitations:
    "Static syntax only. JSX, hooks and imported calls are candidates. Runtime bindings, shadowed names and reflection can differ.",
  supportedLanguages: ["typescript", "tsx", "javascript", "jsx"],
  capabilities: {
    staticImports: true,
    reExports: true,
    dynamicImports: true,
    symbols: true,
    jsxReferences: true,
    hookUsage: true,
    callReferences: true,
  },

  parseFile(filePath: string, source: string, language: LanguageId): ParsedFileResult {
    const lines = source.split(/\r\n|[\n\r\u2028\u2029]/);
    const imports: RawImportStatement[] = [];
    const symbols: SymbolDefinition[] = [];
    const usages: RawSymbolUsage[] = [];
    const routesDetected = new Set<string>();
    const diagnostics: DiagnosticItem[] = [];

    const plugins: ParserPlugin[] = [
      "decorators-legacy",
      "classProperties",
      "classPrivateProperties",
      "classPrivateMethods",
      "dynamicImport",
      "topLevelAwait",
      "importAttributes",
      "exportDefaultFrom",
      "optionalChaining",
      "nullishCoalescingOperator",
    ];

    if (language === "typescript" || language === "tsx") {
      plugins.push("typescript");
    }
    if (language === "tsx" || language === "jsx" || language === "javascript") {
      plugins.push("jsx");
    }

    let ast: ReturnType<typeof parse>;
    try {
      ast = parse(source, {
        sourceType: "unambiguous",
        errorRecovery: true,
        plugins,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Syntax error during AST parse";
      diagnostics.push({
        id: `parse-err-${filePath}`,
        severity: "error",
        stage: "parser",
        filePath,
        message: `AST parser failed on '${filePath}': ${msg}`,
        remediation:
          "Check whether this file uses experimental syntax or generated template markers.",
      });
      return {
        imports,
        symbols,
        usages,
        routesDetected: [],
        diagnostics,
        hadFatalSyntaxError: true,
      };
    }

    const parseErrors = (
      ast as unknown as { errors?: Array<{ message?: string; loc?: { line?: number } }> }
    ).errors;
    if (Array.isArray(parseErrors) && parseErrors.length > 0) {
      const first = parseErrors[0];
      diagnostics.push({
        id: `parse-rec-${filePath}`,
        severity: "warning",
        stage: "parser",
        filePath,
        line: first.loc?.line,
        message: `Recovered from ${parseErrors.length} syntax issue(s): ${first.message ?? "Minor syntax error"}`,
      });
    }

    const importedLocalNames = new Set<string>();
    const programBody = ((ast.program as unknown as AstNode).body as AstNode[]) ?? [];

    const seenSymbols = new Set<string>();
    const recordSymbol = (
      name: string,
      kind: SymbolDefinition["kind"],
      node: AstNode,
      exported: boolean,
      isDefaultExport = false,
    ) => {
      if (!name) return;
      const loc = getLoc(node);
      const baseId = `${filePath}#${name}:${loc.line}`;
      const id = seenSymbols.has(baseId) ? baseId + ":" + loc.column : baseId;
      if (seenSymbols.has(id)) return;
      seenSymbols.add(id);
      symbols.push({
        id,
        name,
        kind,
        line: loc.line,
        column: loc.column,
        endLine: loc.endLine,
        exported,
        isDefaultExport,
      });
    };

    const extractDeclarationSymbols = (decl: AstNode, exported: boolean, isDefault = false) => {
      if (!decl) return;
      const type = decl.type;
      if (type === "FunctionDeclaration") {
        const id = decl.id as AstNode | null;
        const name = (id?.name as string | undefined) ?? (isDefault ? "default" : "");
        const hasJsx = subtreeHasJsx(decl.body);
        recordSymbol(
          name,
          classifyJsSymbolKind(name, hasJsx, "function"),
          decl,
          exported,
          isDefault,
        );
      } else if (type === "ClassDeclaration") {
        const id = decl.id as AstNode | null;
        const name = (id?.name as string | undefined) ?? (isDefault ? "default" : "");
        recordSymbol(name, "class", decl, exported, isDefault);
      } else if (type === "TSInterfaceDeclaration") {
        const id = decl.id as AstNode | null;
        recordSymbol((id?.name as string) ?? "", "interface", decl, exported);
      } else if (type === "TSTypeAliasDeclaration") {
        const id = decl.id as AstNode | null;
        recordSymbol((id?.name as string) ?? "", "type", decl, exported);
      } else if (type === "TSEnumDeclaration") {
        const id = decl.id as AstNode | null;
        recordSymbol((id?.name as string) ?? "", "enum", decl, exported);
      } else if (type === "VariableDeclaration") {
        const declarations = (decl.declarations as AstNode[]) ?? [];
        for (const declarator of declarations) {
          const id = declarator.id as AstNode | null;
          if (id?.type === "Identifier") {
            const name = id.name as string;
            const init = declarator.init as AstNode | null;
            const isFn =
              init?.type === "ArrowFunctionExpression" || init?.type === "FunctionExpression";
            const hasJsx = init ? subtreeHasJsx(init) : false;
            const baseKind = isFn ? "function" : "variable";
            recordSymbol(name, classifyJsSymbolKind(name, hasJsx, baseKind), declarator, exported);
          }
        }
      }
    };

    // Pass 1: Top-level imports, exports, re-exports, and symbol declarations
    for (const stmt of programBody) {
      if (stmt.type === "ImportDeclaration") {
        const srcNode = stmt.source as AstNode | undefined;
        const specifier = (srcNode?.value as string) ?? "";
        const loc = getLoc(stmt);
        const topTypeOnly = stmt.importKind === "type";
        const specifiers = ((stmt.specifiers as AstNode[]) ?? []).map((sp) => {
          const localNode = sp.local as AstNode | undefined;
          const local = (localNode?.name as string) ?? "";
          let imported = local;
          if (sp.type === "ImportDefaultSpecifier") {
            imported = "default";
          } else if (sp.type === "ImportNamespaceSpecifier") {
            imported = "*";
          } else if (sp.type === "ImportSpecifier") {
            const impNode = sp.imported as AstNode | undefined;
            imported = (impNode?.name as string) ?? (impNode?.value as string) ?? local;
          }
          const isTypeOnly = topTypeOnly || sp.importKind === "type";
          if (local && !isTypeOnly) {
            importedLocalNames.add(local);
          }
          return { imported, local, isTypeOnly };
        });

        if (specifier) {
          imports.push({
            specifier,
            kind: "import",
            line: loc.line,
            column: loc.column,
            codeSnippet: getLineSnippet(lines, loc.line),
            importedSymbols: specifiers,
          });
        }
      } else if (stmt.type === "ExportNamedDeclaration") {
        const srcNode = stmt.source as AstNode | null;
        if (srcNode && typeof srcNode.value === "string") {
          const loc = getLoc(stmt);
          const specifiers = ((stmt.specifiers as AstNode[]) ?? []).map((sp) => {
            const localNode = sp.local as AstNode | undefined;
            const expNode = sp.exported as AstNode | undefined;
            const imported = (localNode?.name as string) ?? (expNode?.name as string) ?? "*";
            const local = (expNode?.name as string) ?? imported;
            return {
              imported,
              local,
              isTypeOnly: stmt.exportKind === "type" || sp.exportKind === "type",
            };
          });
          imports.push({
            specifier: srcNode.value,
            kind: "re-export",
            line: loc.line,
            column: loc.column,
            codeSnippet: getLineSnippet(lines, loc.line),
            importedSymbols: specifiers,
          });
        } else if (stmt.declaration) {
          extractDeclarationSymbols(stmt.declaration as AstNode, true, false);
        }
      } else if (stmt.type === "ExportAllDeclaration") {
        const srcNode = stmt.source as AstNode | null;
        if (srcNode && typeof srcNode.value === "string") {
          const loc = getLoc(stmt);
          imports.push({
            specifier: srcNode.value,
            kind: "re-export",
            line: loc.line,
            column: loc.column,
            codeSnippet: getLineSnippet(lines, loc.line),
            importedSymbols: [
              {
                imported: "*",
                local: "*",
                isTypeOnly: stmt.exportKind === "type",
              },
            ],
          });
        }
      } else if (stmt.type === "ExportDefaultDeclaration") {
        const decl = stmt.declaration as AstNode | null;
        if (decl) {
          if (decl.type === "Identifier") {
            const loc = getLoc(stmt);
            symbols.push({
              id: `${filePath}#default:${loc.line}`,
              name: decl.name as string,
              kind: "variable",
              line: loc.line,
              column: loc.column,
              exported: true,
              isDefaultExport: true,
            });
          } else {
            extractDeclarationSymbols(decl, true, true);
          }
        }
      } else {
        extractDeclarationSymbols(stmt, false, false);
      }
    }

    // Pass 2: Dynamic imports, CommonJS require(), JSX usage, hook usage, call references, and route definitions
    const recordedUsageKeys = new Set<string>();

    walkAst(ast.program, (node) => {
      // Dynamic import(...) or require(...)
      if (node.type === "CallExpression") {
        const callee = node.callee as AstNode | undefined;
        const args = (node.arguments as AstNode[]) ?? [];
        const loc = getLoc(node);

        if (callee?.type === "Import" && args.length > 0) {
          const firstArg = args[0];
          if (firstArg.type === "StringLiteral" && typeof firstArg.value === "string") {
            imports.push({
              specifier: firstArg.value,
              kind: "dynamic-import",
              line: loc.line,
              column: loc.column,
              codeSnippet: getLineSnippet(lines, loc.line),
              importedSymbols: [],
            });
          } else if (
            firstArg.type === "TemplateLiteral" &&
            ((firstArg.expressions as AstNode[]) ?? []).length === 0
          ) {
            const quasis = (firstArg.quasis as AstNode[]) ?? [];
            const rawVal = (quasis[0]?.value as { cooked?: string })?.cooked ?? "";
            if (rawVal) {
              imports.push({
                specifier: rawVal,
                kind: "dynamic-import",
                line: loc.line,
                column: loc.column,
                codeSnippet: getLineSnippet(lines, loc.line),
                importedSymbols: [],
              });
            }
          } else {
            imports.push({
              specifier: getLineSnippet(lines, loc.line),
              kind: "dynamic-import",
              line: loc.line,
              column: loc.column,
              codeSnippet: getLineSnippet(lines, loc.line),
              importedSymbols: [],
              isDynamicExpression: true,
            });
          }
          return;
        }

        if (
          callee?.type === "Identifier" &&
          callee.name === "require" &&
          args.length === 1 &&
          args[0].type === "StringLiteral" &&
          typeof args[0].value === "string"
        ) {
          imports.push({
            specifier: args[0].value,
            kind: "import",
            line: loc.line,
            column: loc.column,
            codeSnippet: getLineSnippet(lines, loc.line),
            importedSymbols: [],
          });
          return;
        }

        if (callee?.type === "Identifier" && callee.name === "require") {
          imports.push({
            specifier: "<dynamic require>",
            kind: "import",
            line: loc.line,
            column: loc.column,
            codeSnippet: getLineSnippet(lines, loc.line),
            importedSymbols: [],
            isDynamicExpression: true,
          });
          return;
        }

        // Statically detectable hook call or imported function call
        let targetIdent: string | null = null;
        if (callee?.type === "Identifier" && typeof callee.name === "string") {
          targetIdent = callee.name;
        } else if (
          callee?.type === "MemberExpression" &&
          (callee.object as AstNode | undefined)?.type === "Identifier"
        ) {
          targetIdent = (callee.object as AstNode).name as string;
        }

        if (targetIdent && importedLocalNames.has(targetIdent)) {
          const usageKind: RawSymbolUsage["usageKind"] = /^use[A-Z0-9]/.test(targetIdent)
            ? "hook-usage"
            : "call-reference";
          const dedupKey = `${usageKind}:${targetIdent}:${loc.line}`;
          if (!recordedUsageKeys.has(dedupKey)) {
            recordedUsageKeys.add(dedupKey);
            usages.push({
              localName: targetIdent,
              usageKind,
              line: loc.line,
              column: loc.column,
              codeSnippet: getLineSnippet(lines, loc.line),
            });
          }
        }
      }

      // JSX Component reference & <Route path="..." />
      if (node.type === "JSXOpeningElement") {
        const nameNode = node.name as AstNode | undefined;
        const loc = getLoc(node);
        let rootIdent: string | null = null;

        if (nameNode?.type === "JSXIdentifier" && typeof nameNode.name === "string") {
          rootIdent = nameNode.name;
        } else if (nameNode?.type === "JSXMemberExpression") {
          let curr: AstNode | undefined = nameNode;
          while (curr?.type === "JSXMemberExpression") {
            curr = curr.object as AstNode | undefined;
          }
          if (curr?.type === "JSXIdentifier" && typeof curr.name === "string") {
            rootIdent = curr.name;
          }
        }

        if (rootIdent && /^[A-Z]/.test(rootIdent) && importedLocalNames.has(rootIdent)) {
          const dedupKey = `jsx:${rootIdent}:${loc.line}`;
          if (!recordedUsageKeys.has(dedupKey)) {
            recordedUsageKeys.add(dedupKey);
            usages.push({
              localName: rootIdent,
              usageKind: "jsx-reference",
              line: loc.line,
              column: loc.column,
              codeSnippet: getLineSnippet(lines, loc.line),
            });
          }
        }

        if (nameNode?.type === "JSXIdentifier" && nameNode.name === "Route") {
          const attrs = (node.attributes as AstNode[]) ?? [];
          for (const attr of attrs) {
            if (
              attr.type === "JSXAttribute" &&
              (attr.name as AstNode | undefined)?.name === "path" &&
              (attr.value as AstNode | undefined)?.type === "StringLiteral"
            ) {
              routesDetected.add((attr.value as AstNode).value as string);
            }
          }
        }
      }

      // Route config objects `{ path: "/orders", element: ... }`
      if (node.type === "ObjectExpression") {
        const props = (node.properties as AstNode[]) ?? [];
        let pathValue: string | null = null;
        let hasRouteSibling = false;
        for (const p of props) {
          if (p.type !== "ObjectProperty") continue;
          const keyNode = p.key as AstNode | undefined;
          const keyName = (keyNode?.name as string) ?? (keyNode?.value as string) ?? "";
          const valNode = p.value as AstNode | undefined;
          if (keyName === "path" && valNode?.type === "StringLiteral") {
            const v = valNode.value as string;
            if (v.startsWith("/") || v === "*") {
              pathValue = v;
            }
          }
          if (
            keyName === "element" ||
            keyName === "component" ||
            keyName === "Component" ||
            keyName === "children" ||
            keyName === "loader" ||
            keyName === "lazy"
          ) {
            hasRouteSibling = true;
          }
        }
        if (pathValue && hasRouteSibling) {
          routesDetected.add(pathValue);
        }
      }
    });

    let refinedCategory: NodeCategory | undefined;
    if (routesDetected.size > 0) {
      refinedCategory = "route";
    } else if (symbols.some((s) => s.kind === "hook" && s.exported)) {
      refinedCategory = "hook";
    } else if (symbols.some((s) => s.kind === "component" && s.exported)) {
      refinedCategory = "component";
    }

    return {
      imports,
      symbols,
      usages,
      routesDetected: Array.from(routesDetected),
      refinedCategory,
      diagnostics,
      hadFatalSyntaxError: false,
    };
  },
};
