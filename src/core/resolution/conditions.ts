import { record } from "../contracts/guards";
import type { RawImportStatement } from "../contracts/types";

export function conditions(stmt: RawImportStatement, node: boolean) {
  const active = new Set(["default", stmt.syntax === "require" ? "require" : "import"]);
  if (node) active.add("node");
  if (stmt.importedSymbols.length && stmt.importedSymbols.every((s) => s.isTypeOnly))
    active.add("types");
  return active;
}
export function targetFor(map: unknown, key: string, active: Set<string>, internal: boolean) {
  let selected = map,
    star: string | undefined;
  if (record(map) && Object.keys(map).some((k) => k.startsWith(internal ? "#" : "."))) {
    if (Object.prototype.hasOwnProperty.call(map, key)) selected = map[key];
    else {
      const pattern = Object.keys(map)
        .filter((k) => {
          const [before, after, ...extra] = k.split("*");
          return (
            after !== undefined &&
            !extra.length &&
            key.startsWith(before) &&
            key.endsWith(after) &&
            key.length > before.length + after.length
          );
        })
        .sort((a, b) => b.indexOf("*") - a.indexOf("*") || b.length - a.length)[0];
      if (!pattern) return;
      star = key.slice(pattern.indexOf("*"), key.length - pattern.split("*")[1].length);
      selected = map[pattern];
    }
  } else if (internal || key !== ".") return;
  const trace: string[] = [];
  for (let depth = 0; record(selected) && depth < 8; depth++) {
    const condition = Object.keys(selected).find((k) => active.has(k));
    if (!condition) return;
    trace.push(condition);
    selected = selected[condition];
  }
  if (typeof selected !== "string" || !selected.startsWith("./") || selected.length > 4096) return;
  if (star !== undefined && star.length <= 1024 && selected.split("*").length <= 5)
    selected = selected.split("*").join(star);
  return { target: selected, trace: trace.join(" / ") || "literal" };
}
