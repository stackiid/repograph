export type LanguageId =
  | "typescript"
  | "tsx"
  | "javascript"
  | "jsx"
  | "python"
  | "java"
  | "go"
  | "json"
  | "css"
  | "markdown"
  | "html"
  | "other";

export type NodeCategory =
  | "entry"
  | "component"
  | "hook"
  | "route"
  | "module"
  | "test"
  | "python"
  | "config"
  | "style"
  | "asset";

export type AnalysisStatus = "analyzed" | "metadata-only" | "skipped-limit" | "parse-error";

export type LayoutMode = "hierarchical" | "directory" | "radial" | "tree" | "circular";
