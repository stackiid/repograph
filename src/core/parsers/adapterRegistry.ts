import { babelJsTsAdapter } from "./babelJsTsAdapter";
import { goAdapter } from "./goAdapter";
import { javaAdapter } from "./javaAdapter";
import { pythonAdapter } from "./pythonAdapter";
import type { ParserAdapter, ParsedFileResult } from "./adapterContract";
import type { LanguageId } from "../contracts/types";
export type { ParserAdapter, ParsedFileResult } from "./adapterContract";

export const adapters: readonly ParserAdapter[] = [
  babelJsTsAdapter,
  pythonAdapter,
  javaAdapter,
  goAdapter,
];
export function adapterFor(language: LanguageId) {
  return adapters.find((adapter) => adapter.supportedLanguages.includes(language));
}
export function parseWithRecovery(
  adapter: ParserAdapter,
  path: string,
  source: string,
  language: LanguageId,
): ParsedFileResult {
  try {
    return adapter.parseFile(path, source, language);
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
