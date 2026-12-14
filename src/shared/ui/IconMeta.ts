import {
  faAnchor,
  faBolt,
  faCode,
  faCodeBranch,
  faCube,
  faFile,
  faFileCode,
  faLayerGroup,
  faPalette,
  faPlay,
  faRoute,
  faSliders,
  faVial,
  type IconDefinition,
} from "@fortawesome/free-solid-svg-icons";
import type { NodeCategory, RelationshipKind } from "../../core/contracts/types";

export interface CategoryVisualMeta {
  label: string;
  shortTag: string;
  icon: IconDefinition;
  accentColorVar: string;
}

export const CATEGORY_VISUAL_META: Record<NodeCategory, CategoryVisualMeta> = {
  entry: {
    label: "Entry Module",
    shortTag: "ENTRY",
    icon: faPlay,
    accentColorVar: "var(--accent-primary)",
  },
  component: {
    label: "UI Component",
    shortTag: "COMP",
    icon: faCube,
    accentColorVar: "var(--accent-secondary)",
  },
  hook: {
    label: "React Hook",
    shortTag: "HOOK",
    icon: faAnchor,
    accentColorVar: "var(--accent-primary)",
  },
  route: {
    label: "Route / Page",
    shortTag: "ROUTE",
    icon: faRoute,
    accentColorVar: "var(--status-success)",
  },
  module: {
    label: "Source Module",
    shortTag: "MOD",
    icon: faFileCode,
    accentColorVar: "var(--text-secondary)",
  },
  test: {
    label: "Test Suite",
    shortTag: "TEST",
    icon: faVial,
    accentColorVar: "var(--status-warning)",
  },
  python: {
    label: "Python Module",
    shortTag: "PY",
    icon: faCode,
    accentColorVar: "var(--accent-secondary)",
  },
  config: {
    label: "Configuration",
    shortTag: "CFG",
    icon: faSliders,
    accentColorVar: "var(--text-muted)",
  },
  style: {
    label: "Stylesheet",
    shortTag: "CSS",
    icon: faPalette,
    accentColorVar: "var(--status-success)",
  },
  asset: {
    label: "Document / Asset",
    shortTag: "DOC",
    icon: faFile,
    accentColorVar: "var(--text-muted)",
  },
};

export interface RelationshipVisualMeta {
  label: string;
  shortCode: string;
  strokeDasharray?: string;
  icon: IconDefinition;
  description: string;
}

export const RELATIONSHIP_VISUAL_META: Record<RelationshipKind, RelationshipVisualMeta> = {
  import: {
    label: "Static Import",
    shortCode: "IMP",
    strokeDasharray: undefined,
    icon: faCodeBranch,
    description: "Compile-time ES import, CommonJS require, or Python module import.",
  },
  "re-export": {
    label: "Barrel Re-Export",
    shortCode: "EXP",
    strokeDasharray: "7 4",
    icon: faLayerGroup,
    description: "Re-exported module binding (e.g., export { X } from './X').",
  },
  "dynamic-import": {
    label: "Dynamic Import",
    shortCode: "DYN",
    strokeDasharray: "3 4",
    icon: faBolt,
    description: "Lazy or runtime code-split import() with static string literal.",
  },
  "jsx-reference": {
    label: "JSX Render",
    shortCode: "JSX",
    strokeDasharray: "8 3 2 3",
    icon: faCube,
    description: "JSX element rendered from an imported component symbol.",
  },
  "hook-usage": {
    label: "Hook Invocation",
    shortCode: "HK",
    strokeDasharray: "5 3",
    icon: faAnchor,
    description: "Invocation of an imported custom React hook (use*).",
  },
  "call-reference": {
    label: "Function Call",
    shortCode: "CALL",
    strokeDasharray: "2 3",
    icon: faCode,
    description: "Direct call expression matching an imported function binding.",
  },
};

export const ALL_RELATIONSHIP_KINDS: RelationshipKind[] = [
  "import",
  "re-export",
  "dynamic-import",
  "jsx-reference",
  "hook-usage",
  "call-reference",
];

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
