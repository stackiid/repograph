import type { languageIds } from "./languageIds";
export type LanguageId = (typeof languageIds)[number];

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
