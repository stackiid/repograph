import { treeSignals } from "../technologies/multi/readers";
import { extensions } from "../extensions/builtins";
import type { ParserAdapter, ParsedFileResult } from "./adapterContract";
import type { LanguageId } from "../contracts/types";
export type { ParserAdapter, ParsedFileResult } from "./adapterContract";

export const adapters: readonly ParserAdapter[] = extensions.installed.flatMap((e) =>
  e.kind === "parser" ? [e.adapter] : [],
);
const byLanguage = new Map(
  adapters.flatMap((adapter) => adapter.supportedLanguages.map((id) => [id, adapter] as const)),
);
export function adapterFor(language: LanguageId) {
  return byLanguage.get(language);
}
export function parseWithRecovery(
  adapter: ParserAdapter,
  path: string,
  source: string,
  language: LanguageId,
): ParsedFileResult {
  try {
    const result = adapter.parseFile(path, source, language);
    if (
      typeof result.hadFatalSyntaxError !== "boolean" ||
      ![
        result.imports,
        result.symbols,
        result.usages,
        result.routesDetected,
        result.diagnostics,
      ].every(Array.isArray)
    )
      throw new Error("Invalid parser result");
    if (language === "java" || language === "go") {
      const signals = treeSignals(language, source);
      if (signals.length) result.multiSignals = signals;
    }
    return result;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") throw error;
    return {
      imports: [],
      symbols: [],
      usages: [],
      routesDetected: [],
      hadFatalSyntaxError: true,
      diagnostics: [
        {
          id: "adapter-failure:" + path,
          filePath: path,
          severity: "error",
          stage: "parser",
          message: adapter.displayName + " could not analyze this file.",
          remediation:
            "Inspect syntax and adapter limitations, then reimport. Other files are still available.",
        },
      ],
    };
  }
}
