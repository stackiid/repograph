export interface Layer {
  name: string;
  paths: string[];
  allow: string[];
}
export interface Owner {
  name: string;
  paths: string[];
  allow: string[] | null;
  deny: string[];
}
export interface RuleSet {
  version: 1;
  entries: string[] | null;
  layers: Layer[];
  owners: Owner[];
  exclude: string[];
  exceptions: { from: string; to: string }[];
}
export function emptyRules(): RuleSet {
  return { version: 1, entries: null, layers: [], owners: [], exclude: [], exceptions: [] };
}
