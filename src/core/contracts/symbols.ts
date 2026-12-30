export interface SourceLocation {
  line: number;
  column: number;
}

export interface SymbolDefinition {
  id: string;
  name: string;
  kind:
    | "method"
    | "function"
    | "class"
    | "component"
    | "hook"
    | "interface"
    | "type"
    | "enum"
    | "variable";
  line: number;
  column?: number;
  endLine?: number;
  endColumn?: number;
  scope?: string;
  parameters?: string[];
  aliases?: string[];
  async?: boolean;
  decorated?: boolean;
  exported: boolean;
  isDefaultExport?: boolean;
}

export interface RawImportStatement {
  syntax?: "import" | "require";
  scriptLanguage?: string;
  referenceMode?: ReferenceMode;
  specifier: string;
  kind: "import" | "re-export" | "dynamic-import";
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
  codeSnippet: string;
  importedSymbols: Array<{
    imported: string;
    local: string;
    isTypeOnly: boolean;
  }>;
  isDynamicExpression?: boolean;
}

export interface RawSymbolUsage {
  localName: string;
  usageKind: "jsx-reference" | "hook-usage" | "call-reference";
  line: number;
  column: number;
  endLine?: number;
  endColumn?: number;
  codeSnippet: string;
}
export type ReferenceMode =
  | "path"
  | "root"
  | "library"
  | "module"
  | "unit"
  | "optional-unit"
  | "namespace"
  | "symbol"
  | "implicit"
  | "dynamic"
  | "external";
