import { scriptSource } from "../languages/scriptSections";
import { measureBranches } from "../architecture/complexity";
import { detectFrameworks } from "../frameworks/detect";
import { jsImports } from "./javascript/imports";
import { jsDeclarations } from "./javascript/declarations";
import { jsObservations } from "./javascript/observations";
import { syntaxTree } from "./javascript/program";
import type { DiagnosticItem, LanguageId, NodeCategory } from "../contracts/types";
import type { ParserAdapter, ParsedFileResult } from "./adapterContract";
export const babelJsTsAdapter: ParserAdapter = {
  id: "babel-js-ts",
  displayName: "Babel JavaScript / TypeScript AST Adapter",
  limitations:
    "Direct bindings use lexical and import evidence. JSX and hooks can be candidates. Generated code, reflection and runtime dispatch may differ.",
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
    const diagnostics: DiagnosticItem[] = [];

    let ast: ReturnType<typeof syntaxTree>;
    try {
      ast = syntaxTree(scriptSource(filePath, source), language);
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
        imports: [],
        symbols: [],
        usages: [],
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

    const javascriptSignals: NonNullable<ParsedFileResult["javascriptSignals"]> = [];
    const imports = jsImports(ast.program, lines, javascriptSignals);
    if (javascriptSignals.length > 4096) {
      javascriptSignals.length = 4096;
      diagnostics.push({
        id: "js-limit:" + filePath,
        stage: "parser",
        severity: "warning",
        filePath,
        message: "JavaScript technology scan limit reached. Additional references omitted.",
      });
    }
    const frameworks = detectFrameworks(ast.program, imports, (n, reason) => {
      if (n.loc)
        diagnostics.push({
          id: "dynamic-route:" + filePath + ":" + n.loc.start.line + ":" + n.loc.start.column,
          stage: "parser",
          severity: "info",
          message: reason,
          filePath,
          line: n.loc.start.line,
        });
    });
    const { symbols, owners } = jsDeclarations(ast.program, filePath, frameworks);
    const { observations, usages } = jsObservations(ast.program, imports, owners, lines);
    const routesDetected = new Set(
      frameworks.filter((f) => f.role === "route").map((f) => f.label),
    );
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
      javascriptSignals,
      symbols,
      usages,
      frameworks,
      observations,
      routesDetected: Array.from(routesDetected),
      refinedCategory,
      branches: parseErrors?.length ? undefined : measureBranches(ast.program),
      diagnostics,
      hadFatalSyntaxError: false,
    };
  },
};
