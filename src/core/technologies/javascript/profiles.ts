import api from "./apis.json";
import { legacyProducts, packageRoot } from "./identity";
import { javascript } from "../registry";
import type { JsSignal } from "./syntax";

const packages = new Map(legacyProducts);
const distributions = new Map<string, string>();
const supported = new Map<string, { apis: Set<string>; members: Set<string> }>();
for (const t of javascript) {
  for (const name of t.modules) packages.set(name, t.id);
  for (const name of t.distributions) distributions.set(name, t.id);
  const entry = Object.entries(api).find(([key]) => key === t.id)?.[1];
  if (!entry) throw new Error("Missing JavaScript API definition");
  supported.set(t.id, { apis: new Set(entry[0]), members: new Set(entry[1]) });
}
export function jsProduct(spec: string, declaration = false) {
  const key = packageRoot(spec);
  if (!key || spec.includes("?") || spec.includes("#")) return;
  if (declaration) return distributions.get(key);
  if (spec === "motion/react" || spec.startsWith("motion/react/")) return "motion";
  if (spec === "playwright/test") return "playwright";
  if (key.startsWith("@ember/")) return "ember";
  return packages.get(key);
}
export function supportedSignal(id: string, s: JsSignal, spec: string) {
  if (!s.api) return true;
  const rules = supported.get(id);
  if (!rules) return false;
  if (s.instance && rules.members.has(s.api) && rules.apis.has(s.instance)) return true;
  if (s.rule === "component" && s.api === "default")
    return ["material-ui", "next", "react-native", "ionic", "react"].includes(id);
  if (s.api === "default" && id === "date-fns" && spec.startsWith("date-fns/")) return true;
  return rules.apis.has(s.api) || (rules.members.has(s.api) && !s.instance);
}
