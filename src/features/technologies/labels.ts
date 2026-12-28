import type { TechnologyFinding } from "@/core/contracts/technologies";
export const describeRule = (rule: TechnologyFinding["rule"]) =>
  ({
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
