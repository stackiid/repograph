import { fields, oneOf, optional, positive, text } from "./guards";
import { byId } from "../technologies/registry";
import type { FileNode } from "./files";

export const rulesForTech = {
  manifest: "declared",
  optional: "declared",
  development: "declared",
  locked: "locked",
  import: "imported",
  call: "usage",
  decorator: "usage",
  base: "usage",
  member: "usage",
  configuration: "inferred",
} as const;
export interface TechnologyCandidate extends Omit<TechnologyFinding, "scope"> {
  module: string;
}
export interface TechnologyFinding {
  id: string;
  scope: string;
  rule: keyof typeof rulesForTech;
  line: number;
  column: number;
  version?: string;
}
export const versionPattern = /^(?=.{1,64}$)[vV\d.*<>=~!, ^+-]+(?:a|b|rc|\.post|\.dev)?\d*$/;
export const techShape = fields<TechnologyFinding>({
  id: (v): v is string => text(v) && byId.has(v),
  scope: (v): v is string => text(v) && v.length <= 4096,
  rule: oneOf(...(Object.keys(rulesForTech) as (keyof typeof rulesForTech)[])),
  line: positive,
  column: positive,
  version: optional((v): v is string => text(v) && versionPattern.test(v)),
});
export function consistentTech(node: FileNode, source?: string) {
  if (!node.technologies?.length) return true;
  const seen = new Set<string>();
  let lines: string[] | undefined;
  for (const t of node.technologies) {
    if (t.scope !== "" && (!node.path.startsWith(t.scope + "/") || t.scope.endsWith("/")))
      return false;
    if (t.line > node.lineCount || t.column > node.sizeBytes + 1) return false;
    const kind = rulesForTech[t.rule];
    if ((kind === "usage" || kind === "imported") && node.language !== "python") return false;
    if (t.version && kind !== "declared" && kind !== "locked") return false;
    if (source !== undefined) {
      lines ??= source.split(/\r\n|[\n\r\u2028\u2029]/);
      if (t.column > (lines[t.line - 1]?.length ?? 0) + 1) return false;
    }
    const key = [t.id, t.rule, t.line, t.column].join("/");
    if (seen.has(key)) return false;
    seen.add(key);
  }
  return true;
}
