import { byId, type TechnologyProfile } from "./registry";
import { rulesForTech, type TechnologyFinding } from "../contracts/technologies";
import type { FileNode } from "../contracts/files";

export interface TechnologyGroup {
  profile: TechnologyProfile;
  scope: string;
  files: Set<string>;
  evidence: { node: FileNode; fact: TechnologyFinding }[];
  levels: Set<(typeof rulesForTech)[keyof typeof rulesForTech]>;
  versions: Set<string>;
}
export function inventory(nodes: readonly FileNode[]) {
  const groups = new Map<string, TechnologyGroup>();
  for (const node of nodes)
    for (const fact of node.technologies ?? []) {
      const profile = byId.get(fact.id);
      if (!profile) continue;
      const key = fact.id + ":" + fact.scope;
      let group = groups.get(key);
      if (!group) {
        group = {
          profile,
          scope: fact.scope,
          files: new Set(),
          evidence: [],
          levels: new Set(),
          versions: new Set(),
        };
        groups.set(key, group);
      }
      group.files.add(node.path);
      group.evidence.push({ node, fact });
      group.levels.add(rulesForTech[fact.rule]);
      if (fact.version) group.versions.add(fact.version);
    }
  return Array.from(groups.values()).sort(
    (a, b) => a.profile.name.localeCompare(b.profile.name) || a.scope.localeCompare(b.scope),
  );
}
export function techSummary(nodes: readonly FileNode[], limit = 8) {
  const names = Array.from(
    new Set(
      inventory(nodes)
        .filter((g) => [...g.levels].some((l) => l !== "locked"))
        .map((g) => g.profile.name),
    ),
  );
  return names.length
    ? names.slice(0, limit).join(", ") + (names.length > limit ? " +" + (names.length - limit) : "")
    : "";
}
