import { emptyRules, type RuleSet } from "../contracts/rules";
export function preset(name: "Layers" | "Packages" | "Reset"): RuleSet {
  const base = emptyRules();
  if (name === "Layers")
    base.layers = [
      { name: "UI", paths: ["src/ui/"], allow: ["Domain"] },
      { name: "Domain", paths: ["src/domain/"], allow: [] },
      { name: "Data", paths: ["src/data/"], allow: ["Domain"] },
    ];
  if (name === "Packages")
    base.owners = [
      { name: "Web", paths: ["packages/web/"], allow: ["Shared"], deny: [] },
      { name: "Shared", paths: ["packages/shared/"], allow: null, deny: ["Web"] },
    ];
  return base;
}
