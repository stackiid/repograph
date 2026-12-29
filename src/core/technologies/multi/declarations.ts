import type { TechnologyFinding } from "../../contracts/technologies";
import { versionPattern } from "../../contracts/technologies";
import { sourceLines } from "../../source/lines";

export type Declaration = Omit<TechnologyFinding, "scope">;
export interface PackageRoot {
  declared: Set<string>;
  aliases: Map<string, string>;
  local: Set<string>;
}
export type Declare = (
  id: string,
  at: number,
  version?: string,
  rule?: "development" | "manifest" | "optional" | "locked",
  alias?: string,
) => void;
export type MetadataReader = (
  name: string,
  text: string,
  declare: Declare,
  root: PackageRoot,
) => void;
export function readMetadata(name: string, text: string, read: MetadataReader, root: PackageRoot) {
  const result: Declaration[] = [];
  const offsets = [0];
  for (const m of text.matchAll(/\r\n|[\r\n\u2028\u2029]/g)) offsets.push(m.index + m[0].length);
  read(
    name,
    text,
    (id, at, v, rule = "manifest", alias) => {
      if (!id || at < 0 || at >= text.length || result.length >= 4097) return;
      if (rule !== "locked") root.declared.add(id);
      let lo = 0,
        hi = offsets.length;
      while (hi - lo > 1) {
        const mid = (lo + hi) >>> 1;
        if (offsets[mid] <= at) lo = mid;
        else hi = mid;
      }
      const version = v?.trim();
      result.push({
        id,
        rule,
        line: lo + 1,
        column: at - offsets[lo] + 1,
        ...(version && versionPattern.test(version) ? { version } : {}),
        ...(alias && /^[\w.-]{1,100}$/.test(alias) ? { alias } : {}),
      });
    },
    root,
  );
  return result;
}
export function eachLine(text: string, process: (line: string, at: number) => void) {
  let pos = 0;
  for (const line of sourceLines(text)) {
    if (line.length <= 16384) process(line, pos);
    pos += line.length;
    pos += text.startsWith("\r\n", pos) ? 2 : 1;
  }
}
export function attribute(tag: string, key: string) {
  return new RegExp("\\s" + key + "\\s*=\\s*([\"'])([^\"']+)\\1", "i").exec(tag)?.[2];
}
