import type {
  DiagnosticItem,
  LanguageId,
  NodeCategory,
  RawImportStatement,
  RawSymbolUsage,
  SymbolDefinition,
} from "../contracts/types";

export interface ParsedFileResult {
  imports: RawImportStatement[];
  symbols: SymbolDefinition[];
  usages: RawSymbolUsage[];
  routesDetected: string[];
  refinedCategory?: NodeCategory;
  diagnostics: DiagnosticItem[];
  hadFatalSyntaxError: boolean;
}

export interface ParserAdapter {
  id: string;
  displayName: string;
  limitations: string;
  supportedLanguages: LanguageId[];
  capabilities: {
    staticImports: boolean;
    reExports: boolean;
    dynamicImports: boolean;
    symbols: boolean;
    jsxReferences: boolean;
    hookUsage: boolean;
    callReferences: boolean;
  };
  parseFile(filePath: string, source: string, language: LanguageId): ParsedFileResult;
}
