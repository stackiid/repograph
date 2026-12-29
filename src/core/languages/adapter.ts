import { sourceReader } from "../technologies/multi/readers";
import type { Signal } from "../technologies/multi/source";
import { sourceLines } from "../source/lines";
import type { ParserAdapter, ParsedFileResult } from "../parsers/adapterContract";
import type { Profile, Rules } from "./profile";
import { lexer } from "./lexer";
import { profiles, rulesFor, interpreterLanguage } from "./catalog";

function scan(file: string, source: string, rules: Rules, language: string): ParsedFileResult {
  const result: ParsedFileResult = {
    imports: [],
    symbols: [],
    usages: [],
    observations: [],
    routesDetected: [],
    diagnostics: [],
    hadFatalSyntaxError: false,
  };
  const events: Signal[] = [];
  const feed = sourceReader(language, events);
  const tokens = lexer(rules);
  const state = new Map<string, string>();
  let line = 0;
  const warn = (message: string) => {
    if (result.diagnostics.length >= 8) return;
    result.diagnostics.push({
      id: file + ":scan:" + result.diagnostics.length,
      severity: "warning",
      stage: "parser",
      message,
      line,
      filePath: file,
    });
  };
  const defined = new Set<number>();
  const seen = new Set<string>();
  for (const raw of sourceLines(source)) {
    line++;
    if (
      result.symbols.length + result.imports.length + (result.observations?.length ?? 0) >=
      8192
    ) {
      warn("Stopped after the file's static analysis budget was reached.");
      break;
    }
    if (raw.length > 16384) {
      warn("Skipped an unusually long source line.");
      continue;
    }
    const { code, literal, broken } = tokens.line(raw);
    if (broken) warn("Incomplete or multiline literal. Some references may be unavailable.");
    if (!code.trim()) continue;
    feed?.(code, literal, line);
    const codeSnippet = raw.trim().slice(0, 220);
    defined.clear();
    seen.clear();
    rules.scan({
      state,
      line,
      interpreter: interpreterLanguage,
      code,
      file,
      literal,
      warn,
      namespace: (name) => {
        result.packageName = name;
      },
      define(name, kind, at = code.indexOf(name)) {
        if (!name || name.length > 512 || at < 0 || defined.has(at)) return;
        defined.add(at);
        result.symbols.push({
          name,
          kind,
          line,
          column: at + 1,
          endColumn: at + name.length + 1,
          endLine: line,
          scope: "",
          exported: true,
          id: file + ":decl:" + line + ":" + at,
        });
      },
      link(specifier, mode, at = 0, kind = "import", scriptLanguage) {
        if (!specifier || specifier.length > 4096) {
          warn("Missing or oversized dependency name.");
          return;
        }
        const key = JSON.stringify([specifier, mode, at, kind, scriptLanguage]);
        if (seen.has(key)) return;
        seen.add(key);
        result.imports.push({
          specifier,
          kind,
          line,
          column: Math.max(0, at) + 1,
          codeSnippet,
          importedSymbols: [],
          referenceMode: mode,
          scriptLanguage,
        });
      },
    });
    if (!code.includes("(")) continue;
    for (const call of code.matchAll(/\b([A-Za-z_]\w*)\s*\(/g)) {
      const name = call[1],
        at = call.index!;
      if (
        defined.has(at) ||
        /^(?:if|for|while|switch|catch|return|function|match|with|select|values|in|case|sizeof|assert|new|and|or)$/i.test(
          name,
        )
      )
        continue;
      const prefix = code.slice(Math.max(0, at - 120), at);
      const qualifier = /(\w+)(?:\.|::|->)$/.exec(prefix)?.[1];
      result.observations!.push({
        name,
        qualifier,
        kind: "call",
        line,
        column: at + 1,
        endLine: line,
        endColumn: at + name.length + 1,
      });
      if (!qualifier)
        result.usages.push({
          localName: name,
          usageKind: "call-reference",
          line,
          column: at + 1,
          codeSnippet,
        });
    }
  }
  if (events.length) result.multiSignals = events;
  if (tokens.pending()) warn("Unclosed block comment or multiline string.");
  return result;
}
function adapter(p: Profile): ParserAdapter {
  return {
    id: "static-" + p.id,
    displayName: p.name + " static analyzer",
    limitations: p.notes ?? "Static declarations and literal dependencies only.",
    supportedLanguages: [p.id],
    capabilities: {
      staticImports: true,
      reExports: p.id === "dart",
      dynamicImports: false,
      symbols: true,
      jsxReferences: false,
      hookUsage: false,
      callReferences: true,
    },
    parseFile: (file, source) => scan(file, source, rulesFor(p.id)!, p.id),
  };
}
export const additionalAdapters = profiles.filter((p) => p.rules).map(adapter);
