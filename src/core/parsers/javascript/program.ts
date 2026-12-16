import { parse, type ParserPlugin } from "@babel/parser";
import type { LanguageId } from "../../contracts/types";
export function syntaxTree(source: string, language: LanguageId) {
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

  return parse(source, { sourceType: "unambiguous", errorRecovery: true, plugins });
}
