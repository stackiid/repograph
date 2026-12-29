import type { LanguageId, RawImportStatement, SymbolDefinition } from "../contracts/types";
import type { ReferenceMode } from "../contracts/symbols";
export interface ScanLine {
  code: string;
  file: string;
  state: Map<string, string>;
  line: number;
  interpreter: (name: string) => LanguageId | undefined;
  define(name: string, kind: SymbolDefinition["kind"], at?: number): void;
  namespace(name: string): void;
  link(
    specifier: string,
    mode: ReferenceMode,
    at?: number,
    kind?: RawImportStatement["kind"],
    scriptLanguage?: LanguageId,
  ): void;
  literal(at: number): string;
  warn(reason: string): void;
}
export interface Rules {
  comments: string[];
  lineComment?: RegExp;
  identifierQuote?: boolean;
  hashAttribute?: boolean;
  blocks?: [string, string][];
  quotes?: string;
  keywords: string;
  insensitive?: boolean;
  scan(ctx: ScanLine): void;
}
export type Profile = {
  id: LanguageId;
  name: string;
  badge: string;
  extensions: string[];
  filenames?: string[];
  rules?: () => Rules;
  notes?: string;
  /** Strong source signatures for shared suffixes, checked before fallback. */
  claims?: Record<string, RegExp>;
  interpreter?: string;
  moduleCase?: "lower" | "capitalize";
  modulePaths?: boolean;
};
