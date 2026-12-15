import { rejectDuplicateKeys } from "../contracts/jsonKeys";
import { fields, list, nullable } from "../contracts/guards";
import type { Layer, Owner, RuleSet } from "../contracts/rules";
import { matches, validSelector } from "./selectors";
export const MAX_RULE_BYTES = 65536;
const name = (s: unknown): s is string =>
  typeof s === "string" && /^[a-zA-Z][a-zA-Z0-9 _-]{0,47}$/.test(s) && s === s.trim();
const file = (s: unknown): s is string => validSelector(s) && !s.endsWith("/");
const paths = list(validSelector, 64),
  names = list(name, 64);
const layer = fields<Layer>({ name, paths, allow: names });
const owner = fields<Owner>({ name, paths, allow: nullable(names), deny: names });
const rules = fields<RuleSet>({
  version: (v): v is 1 => v === 1,
  entries: nullable(list(file, 256)),
  layers: list(layer, 64),
  owners: list(owner, 64),
  exclude: paths,
  exceptions: list(
    fields<{ from: string; to: string }>({ from: validSelector, to: validSelector }),
    128,
  ),
});
function unique(values: string[], label: string) {
  if (new Set(values).size !== values.length) throw new Error("Remove duplicate " + label + ".");
}
function checkGroups(groups: (Layer | Owner)[], label: string) {
  const known = groups.map((g) => g.name);
  unique(known, label + " names");
  const existing = new Map<string, string>();
  for (const g of groups) {
    if (!g.paths.length) throw new Error(g.name + " needs a file or directory path.");
    for (const path of g.paths) {
      for (const [other, prev] of existing)
        if (matches(path, other) || matches(other, path))
          throw new Error(
            "Ambiguous " +
              label +
              " paths in " +
              prev +
              " and " +
              g.name +
              ": " +
              other +
              " overlaps " +
              path +
              ".",
          );
      existing.set(path, g.name);
    }
    const names = [...(g.allow ?? []), ...("deny" in g ? g.deny : [])];
    for (const target of names) {
      if (!known.includes(target))
        throw new Error(
          "Unknown " + label + " target " + target + " in " + g.name + ". Define it first.",
        );
      if (target === g.name)
        throw new Error(
          "Remove the self-reference in " + g.name + ". Internal edges are always allowed.",
        );
    }
    unique(names, "or conflicting targets for " + g.name);
  }
}
export function validateRules(value: unknown): RuleSet {
  if (!rules(value))
    throw new Error(
      "Invalid rule schema. Use version 1, all six fields, relative paths without wildcards and named groups. Load a preset for an example.",
    );
  if (new TextEncoder().encode(JSON.stringify(value)).length > MAX_RULE_BYTES)
    throw new Error("Rules exceed 64 KiB.");
  if (value.entries !== null && !value.entries.length)
    throw new Error("List at least one entry file or use null for automatic entries.");
  unique(value.entries ?? [], "entry paths");
  unique(value.exclude, "exclusions");
  unique(
    value.exceptions.map((e) => JSON.stringify([e.from, e.to])),
    "exceptions",
  );
  checkGroups(value.layers, "layer");
  checkGroups(value.owners, "owner");
  return value;
}
export function parseRules(text: string) {
  if (text.length > MAX_RULE_BYTES || new TextEncoder().encode(text).length > MAX_RULE_BYTES)
    throw new Error("Rule file exceeds 64 KiB.");
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch (error) {
    throw new Error("Correct the JSON syntax. " + (error instanceof Error ? error.message : ""));
  }
  rejectDuplicateKeys(text);
  return validateRules(value);
}
