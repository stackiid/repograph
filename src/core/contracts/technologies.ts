import { fields, oneOf, optional, positive, text } from "./guards";
import { byId } from "../technologies/registry";
import type { FileNode } from "./files";

export const rulesForTech = {
  peer: "declared",
  type: "imported",
  reexport: "imported",
  alias: "imported",
  require: "imported",
  dynamic: "imported",
  component: "usage",
  construct: "usage",
  container: "inferred",
  fileRoute: "inferred",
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
  alias?: string;
  side?: "client" | "server";
}
export const versionPattern = /^(?=.{1,64}$)[vV\d.*<>=~!, ^+-]+(?:a|b|rc|\.post|\.dev)?\d*$/;
export const techShape = fields<TechnologyFinding>({
  id: (v): v is string => text(v) && byId.has(v),
  scope: (v): v is string => text(v) && v.length <= 4096,
  rule: oneOf(...(Object.keys(rulesForTech) as (keyof typeof rulesForTech)[])),
  line: positive,
  column: positive,
  alias: optional((v): v is string => text(v) && /^[\w@.$/-]{1,100}$/.test(v)),
  side: optional(oneOf("client", "server")),
  version: optional((v): v is string => text(v) && versionPattern.test(v)),
});
export function consistentTech(node: FileNode, source?: string, pass?: 1 | 2) {
  if (!node.technologies?.length) return true;
  const seen = new Set<string>();
  let lines: string[] | undefined;
  for (const t of node.technologies) {
    if (t.scope !== "" && (!node.path.startsWith(t.scope + "/") || t.scope.endsWith("/")))
      return false;
    if (t.line > node.lineCount || t.column > node.sizeBytes + 1) return false;
    const kind = rulesForTech[t.rule];
    const js = byId.get(t.id)?.ecosystem === "JavaScript";
    if ((js && pass !== 2) || (t.side && t.id !== "socket-io")) return false;
    if (
      !js &&
      (t.alias ||
        [
          "peer",
          "type",
          "reexport",
          "alias",
          "require",
          "dynamic",
          "component",
          "construct",
          "container",
          "fileRoute",
        ].includes(t.rule))
    )
      return false;
    if (kind === "usage" || kind === "imported") {
      if (
        js
          ? !["javascript", "jsx", "tsx", "typescript"].includes(node.language)
          : node.language !== "python"
      )
        return false;
    }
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
