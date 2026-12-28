import { record } from "../../contracts/guards";
import { versionPattern } from "../../contracts/technologies";

const sections = {
  dependencies: "manifest",
  devDependencies: "development",
  optionalDependencies: "optional",
  peerDependencies: "peer",
} as const;
export type PackageEntry = {
  name: string;
  key: string;
  rule: (typeof sections)[keyof typeof sections] | "locked";
  version?: string;
  line: number;
  column: number;
  local?: boolean;
};
export const packageName = /^(?:@[\w.-]+\/)?[\w.-]+$/;
const version = (s: string) => (versionPattern.test(s) ? s : undefined);
export const jsMetadata =
  /^(?:package\.json|package-lock\.json|npm-shrinkwrap\.json|yarn\.lock|pnpm-lock\.yaml)$/;

// Record exact key positions while ignoring quoted values, including lockfile URLs.
// JSON.parse remains authoritative for the content of dependency objects.
function positions(source: string) {
  const fields = new Map<string, { line: number; column: number }>();
  const stack: string[] = [];
  let key = "",
    line = 1,
    offset = 0;
  for (const match of source.matchAll(/"(?:[^"\\]|\\.)*"|[\[\]{}]|\r\n|[\n\r\u2028\u2029]/g)) {
    const part = match[0];
    if (part === "{" || part === "[") {
      stack.push(key);
      key = "";
      continue;
    }
    if (part === "}" || part === "]") {
      stack.pop();
      continue;
    }
    if (!part.startsWith('"')) {
      line++;
      offset = match.index + part.length;
      continue;
    }
    if (stack.length > 2) continue;
    let i = match.index + part.length;
    while (/\s/.test(source[i] ?? "")) i++;
    if (source[i] !== ":") continue;
    key = JSON.parse(part);
    if (stack.length === 2)
      fields.set(stack[1] + "\n" + key, { line, column: match.index - offset + 2 });
  }
  return fields;
}

export function npmEntries(file: string, source: string): PackageEntry[] {
  const rows: PackageEntry[] = [];
  if (file === "yarn.lock" || file === "pnpm-lock.yaml") {
    const yarn = file === "yarn.lock";
    let section = yarn;
    const lines = source.split(/\r\n|[\n\r\u2028\u2029]/);
    for (const [i, line] of lines.entries()) {
      if (line.length > 8192) continue;
      if (!yarn && /^\S/.test(line)) section = /^packages:\s*$/.test(line);
      if (!section) continue;
      const match = yarn
        ? /^["']?((?:@[\w.-]+\/)?[\w.-]+)@.*:\s*$/.exec(line)
        : /^  ['"]?\/?((?:@[\w.-]+\/)?[\w.-]+)[@/]([^:'"(\s]+)[^:]*:/.exec(line);
      if (!match) continue;
      const resolved = yarn
        ? /^\s+version:?\s+["']?([\w.+-]+)/.exec(lines[i + 1] ?? "")?.[1]
        : match[2];
      rows.push({
        name: match[1],
        key: match[1],
        rule: "locked",
        version: version(resolved ?? ""),
        line: i + 1,
        column: line.indexOf(match[1]) + 1,
      });
    }
    return rows;
  }
  const data: unknown = JSON.parse(source);
  if (!record(data)) return [];
  const at = positions(source);
  if (file === "package.json") {
    for (const section of Object.keys(sections) as (keyof typeof sections)[]) {
      const field = data[section];
      if (!record(field)) continue;
      for (const [key, value] of Object.entries(field)) {
        if (!packageName.test(key) || typeof value !== "string") continue;
        const alias = /^npm:((?:@[\w.-]+\/)?[\w.-]+)(?:@(.+))?$/.exec(value);
        const local = /^(?:workspace:|file:|link:|portal:|\.{1,2}\/|\/)/.test(value);
        const pos = at.get(section + "\n" + key);
        if (pos)
          rows.push({
            name: alias?.[1] ?? key,
            key,
            local,
            rule: sections[section],
            version: version(alias?.[2] ?? value),
            ...pos,
          });
      }
    }
  } else {
    const group = record(data.packages) ? "packages" : "dependencies";
    const deps = data[group];
    if (record(deps))
      for (const [key, item] of Object.entries(deps)) {
        if (!record(item) || item.link || (group === "packages" && !key.includes("node_modules/")))
          continue;
        const name = typeof item.name === "string" ? item.name : key.split("node_modules/").pop()!;
        const pos = at.get(group + "\n" + key);
        if (pos && packageName.test(name))
          rows.push({
            name,
            key: name,
            rule: "locked",
            version: typeof item.version === "string" ? version(item.version) : undefined,
            ...pos,
          });
      }
  }
  return rows;
}
