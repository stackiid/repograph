import type {
  DiagnosticItem,
  LanguageId,
  NodeCategory,
  RawImportStatement,
  RawSymbolUsage,
  SymbolDefinition,
} from "../contracts/types";

export interface Observation {
  kind: "call" | "read" | "jsx" | "type";
  name: string;
  qualifier?: string;
  line: number;
  column: number;
  endLine: number;
  endColumn: number;
  ownerId?: string;
  dynamic?: boolean;
  blocked?: string;
  via?: string;
  at?: number[];
  conditional?: boolean;
  arguments?: string[];
  result?: string;
  returns?: boolean;
}
export interface ParsedFileResult {
  multiSignals?: import("../technologies/multi/source").Signal[];
  javascriptSignals?: import("../technologies/javascript/syntax").JsSignal[];
  technologyCandidates?: import("../contracts/technologies").TechnologyCandidate[];
  branches?: import("../contracts/files").BranchProfile;
  observations?: Observation[];
  packageName?: string;
  frameworks?: import("../contracts/types").FrameworkFinding[];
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
