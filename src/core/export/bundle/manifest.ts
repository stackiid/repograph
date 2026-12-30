import type { ProjectGraph } from "../../contracts/types";
import { count, fields, oneOf } from "../../contracts/guards";
export interface Manifest {
  format: "RepoGraph";
  version: 1;
  schemaVersion: "1.0.0" | "1.1.0" | "1.2.0" | "1.3.0" | "1.4.0" | "1.5.0" | "1.6.0" | "1.7.0";
  mode: "analysis" | "source";
  sourceCount: number;
}
export const validManifest = fields<Manifest>({
  format: oneOf("RepoGraph"),
  version: (v): v is 1 => v === 1,
  schemaVersion: oneOf("1.0.0", "1.1.0", "1.2.0", "1.3.0", "1.4.0", "1.5.0", "1.6.0", "1.7.0"),
  mode: oneOf("analysis", "source"),
  sourceCount: count,
});
export function verifyContents(m: Manifest, g: ProjectGraph) {
  const count = Object.keys(g.sourceContents).length;
  if (m.sourceCount !== count) throw new Error("Snapshot manifest and source count disagree.");
  if (m.mode === "analysis") {
    if (
      count ||
      g.edges.some((e) => e.evidence.some((v) => !!v.codeSnippet)) ||
      g.unresolvedImports.some((u) => !!u.codeSnippet)
    )
      throw new Error("Analysis-only snapshot contains source or statement text.");
  } else if (
    !count ||
    g.nodes.some(
      (n) => n.lineCount > 0 && !Object.prototype.hasOwnProperty.call(g.sourceContents, n.id),
    )
  ) {
    throw new Error(
      "Source bundle is incomplete. Reimport the original ZIP or choose analysis only.",
    );
  }
}
