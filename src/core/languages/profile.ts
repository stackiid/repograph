import type { LanguageId, RawImportStatement, SymbolDefinition } from "../contracts/types";
import type { ReferenceMode } from "../contracts/symbols";
export interface ScanLine {
  code: string;
  file: string;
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
  rules?: () => Rules;
  notes?: string;
};
