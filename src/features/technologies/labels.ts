import type { TechnologyFinding } from "@/core/contracts/technologies";
export const describeRule = (rule: TechnologyFinding["rule"]) =>
  ({
    peer: "Peer dependency",
    type: "Type only",
    reexport: "Re-export",
    alias: "Aliased import",
    require: "CommonJS import",
    dynamic: "Dynamic import",
    component: "JSX component",
    construct: "Constructor",
    container: "Inferred from script section",
    fileRoute: "Inferred from file route",
    manifest: "Declared",
    optional: "Optional dependency",
    development: "Development dependency",
    locked: "Lockfile",
    import: "Imported",
    call: "API call",
    decorator: "Decorator",
    base: "Base class",
    member: "Member reference",
    configuration: "Inferred from configuration",
  })[rule];
