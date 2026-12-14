import type {
  LanguageId,
  RawImportStatement,
  RawSymbolUsage,
  SymbolDefinition,
} from "../contracts/types";
import type { ParsedFileResult, ParserAdapter } from "./adapterContract";

/**
 * Replaces triple-quoted strings with line-preserving spaces so docstrings containing
 * example `import ...` code are never misclassified as real module imports.
 */
function maskPythonDocstrings(source: string): string {
  return source.replace(/("""[\s\S]*?"""|'''[\s\S]*?''')/g, (match) =>
    match.replace(/[^\r\n]/g, " "),
  );
}

export const pythonAdapter: ParserAdapter = {
  id: "python-static",
  displayName: "Python Static Module & Symbol Adapter",
  limitations:
    "Line-based recognition of common imports and declarations. Python syntax validation, name shadowing and runtime imports are outside this adapter.",
  supportedLanguages: ["python"],
  capabilities: {
    staticImports: true,
    reExports: false,
    dynamicImports: true,
    symbols: true,
    jsxReferences: false,
    hookUsage: false,
    callReferences: true,
  },

  parseFile(filePath: string, source: string, _language: LanguageId): ParsedFileResult {
    const rawLines = source.split(/\r\n|[\n\r\u2028\u2029]/);
    const sanitized = maskPythonDocstrings(source);
    const cleanLines = sanitized.split(/\r\n|[\n\r\u2028\u2029]/);

    const imports: RawImportStatement[] = [];
    const symbols: SymbolDefinition[] = [];
    const usages: RawSymbolUsage[] = [];
    const importedLocalNames = new Set<string>();
    const isInitFile = filePath.endsWith("/__init__.py") || filePath === "__init__.py";

    let i = 0;
    while (i < cleanLines.length) {
      const startLine = i + 1;
      const lineWithoutComment = cleanLines[i].replace(/#.*$/, "");
      const trimmed = lineWithoutComment.trim();

      if (!trimmed) {
        i += 1;
        continue;
      }

      // Accumulate parenthesized multiline statements e.g. `from .models import (\n A,\n B\n)`
      let combined = trimmed;
      let openParens =
        (lineWithoutComment.match(/\(/g)?.length ?? 0) -
        (lineWithoutComment.match(/\)/g)?.length ?? 0);

      while (openParens > 0 && i + 1 < cleanLines.length) {
        i += 1;
        const nextClean = cleanLines[i].replace(/#.*$/, "");
        combined += " " + nextClean.trim();
        openParens += (nextClean.match(/\(/g)?.length ?? 0) - (nextClean.match(/\)/g)?.length ?? 0);
      }

      // 1. `from <module> import <targets>`
      const fromMatch = /^from\s+([A-Za-z0-9_.]+)\s+import\s+(.+)$/.exec(combined);
      if (fromMatch) {
        const modSpec = fromMatch[1].trim();
        const targetsRaw = fromMatch[2].replace(/[()]/g, "").trim();
        const parsedSpecs = targetsRaw
          .split(",")
          .map((part) => part.trim())
          .filter(Boolean)
          .map((part) => {
            const asParts = part.split(/\s+as\s+/);
            const imported = asParts[0].trim();
            const local = (asParts[1] ?? asParts[0]).trim();
            if (local && local !== "*") {
              importedLocalNames.add(local);
            }
            return { imported, local, isTypeOnly: false };
          });

        imports.push({
          specifier: modSpec,
          kind: isInitFile ? "re-export" : "import",
          line: startLine,
          column: (cleanLines[startLine - 1].search(/\S/) ?? 0) + 1,
          codeSnippet: (rawLines[startLine - 1] ?? trimmed).trim().slice(0, 180),
          importedSymbols: parsedSpecs,
        });
        i += 1;
        continue;
      }

      // 2. `import <modA [as aliasA], modB>`
      const importMatch = /^import\s+(.+)$/.exec(combined);
      if (importMatch) {
        const parts = importMatch[1]
          .split(",")
          .map((p) => p.trim())
          .filter(Boolean);
        for (const part of parts) {
          const asMatch = /^([A-Za-z0-9_.]+)(?:\s+as\s+([A-Za-z0-9_]+))?$/.exec(part);
          if (asMatch) {
            const modName = asMatch[1];
            const localAlias = asMatch[2] ?? modName.split(".")[0];
            importedLocalNames.add(localAlias);
            imports.push({
              specifier: modName,
              kind: isInitFile ? "re-export" : "import",
              line: startLine,
              column: (cleanLines[startLine - 1].search(/\S/) ?? 0) + 1,
              codeSnippet: (rawLines[startLine - 1] ?? trimmed).trim().slice(0, 180),
              importedSymbols: [{ imported: "*", local: localAlias, isTypeOnly: false }],
            });
          }
        }
        i += 1;
        continue;
      }

      // 3. `importlib.import_module(...)`
      const dynMatch = /\bimport_module\(\s*(['"])([^'"]+)\1\s*\)/.exec(lineWithoutComment);
      const dynamicExpression = /\b(?:import_module|__import__)\s*\(/.exec(lineWithoutComment);
      if (!dynMatch && dynamicExpression) {
        imports.push({
          specifier: "<dynamic expression>",
          kind: "dynamic-import",
          isDynamicExpression: true,
          line: startLine,
          column: dynamicExpression.index + 1,
          codeSnippet: (rawLines[startLine - 1] ?? trimmed).trim().slice(0, 180),
          importedSymbols: [],
        });
      } else if (dynMatch) {
        imports.push({
          specifier: dynMatch[2],
          kind: "dynamic-import",
          line: startLine,
          column: dynMatch.index + 1,
          codeSnippet: (rawLines[startLine - 1] ?? trimmed).trim().slice(0, 180),
          importedSymbols: [],
        });
      }

      // 4. Function or Class definitions
      const defMatch = /^(?:async\s+)?def\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(trimmed);
      if (defMatch) {
        const name = defMatch[1];
        symbols.push({
          id: `${filePath}#${name}:${startLine}`,
          name,
          kind: "function",
          line: startLine,
          column: lineWithoutComment.search(/\S/) + 1,
          exported: !name.startsWith("_"),
        });
      } else {
        const classMatch = /^class\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(trimmed);
        if (classMatch) {
          const name = classMatch[1];
          symbols.push({
            id: `${filePath}#${name}:${startLine}`,
            name,
            kind: "class",
            line: startLine,
            column: lineWithoutComment.search(/\S/) + 1,
            exported: !name.startsWith("_"),
          });
        }
      }

      i += 1;
    }

    // Pass 2: Call references to imported local identifiers
    const seenCallKeys = new Set<string>();
    for (let ln = 0; ln < cleanLines.length; ln++) {
      const text = cleanLines[ln].replace(/#.*$/, "");
      if (/^\s*(from|import)\b/.test(text)) continue;
      const callRegex = /\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g;
      let m: RegExpExecArray | null;
      while ((m = callRegex.exec(text)) !== null) {
        const ident = m[1];
        if (importedLocalNames.has(ident)) {
          const key = `${ident}:${ln + 1}`;
          if (!seenCallKeys.has(key)) {
            seenCallKeys.add(key);
            usages.push({
              localName: ident,
              usageKind: "call-reference",
              line: ln + 1,
              column: m.index + 1,
              codeSnippet: (rawLines[ln] ?? "").trim().slice(0, 180),
            });
          }
        }
      }
    }

    return {
      imports,
      symbols,
      usages,
      routesDetected: [],
      diagnostics: [],
      hadFatalSyntaxError: false,
    };
  },
};
