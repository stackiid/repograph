import { byDistribution, packageKey } from "../registry";
import { versionPattern, type TechnologyFinding } from "../../contracts/technologies";

type Rule = TechnologyFinding["rule"];
const quote = /(['"])([^'"]+)\1/g;
const requirement = /^([a-zA-Z0-9][\w.-]*)(?:\[[^\]]+\])?\s*(.*)$/;
const keyValue = /^(?=(?:"[\w.-]+"|'[\w.-]+'|[\w.-]+)\s*=(?!=))["']?([\w.-]+)["']?\s*=\s*(.*)$/;
const lockTOML = /^(poetry\.lock|uv\.lock|pylock\.toml)$/i;
export const includeLine = /^(?:-r\s*|--requirement[= ]+)([a-zA-Z0-9_./-]+)\s*(?:#.*)?$/;

// Parse literal dependency declarations only. Never evaluate TOML substitutions,
// requirement URLs, build hooks or setup.py. Persist versions only if bounded.
export function manifestFacts(
  filename: string,
  source: string,
  scope: string,
  emit: (fact: TechnologyFinding) => void,
  warn: (reason: string) => void,
) {
  let section = "",
    mode: Rule | undefined,
    lock: TechnologyFinding | undefined;
  const lower = filename.toLowerCase();
  const lines = source.split(/\r\n|[\n\r\u2028\u2029]/);
  function add(spec: string, line: number, rule: Rule, column = 1) {
    const match = requirement.exec(spec.trim());
    if (!match) return;
    const profile = byDistribution.get(packageKey(match[1]));
    if (!profile) return;
    const range = match[2].split(/[;#]/)[0].trim();
    if (range && !/^(?:[!<>=~^*@(\d]|--hash)/.test(range)) return;
    const fact: TechnologyFinding = { id: profile.id, rule, scope, line, column };
    if (versionPattern.test(range)) fact.version = range;
    emit(fact);
    return fact;
  }
  if (lower === "pipfile.lock") {
    try {
      const data = JSON.parse(source);
      const positions = new Map<string, number>();
      for (const [i, line] of lines.entries()) {
        if (line.length > 65536) continue;
        for (const m of line.matchAll(/"([\w.-]+)"\s*:/g)) positions.set(m[1], i + 1);
      }
      for (const group of ["default", "develop"]) {
        const groupData: unknown = data?.[group];
        if (!groupData || typeof groupData !== "object") continue;
        for (const [k, v] of Object.entries(groupData)) {
          const f = add(k, positions.get(k) ?? 1, "locked");
          if (f && v && typeof v.version === "string" && versionPattern.test(v.version))
            f.version = v.version;
        }
      }
    } catch {
      warn("Could not read Pipfile.lock.");
    }
    return;
  }
  for (const [i, raw] of lines.entries()) {
    if (raw.length > 16384) {
      warn("Long dependency line omitted.");
      continue;
    }
    const line = raw.trim().split("#")[0].trim();
    if (!line || line.startsWith(";")) continue;
    const num = i + 1;
    const header = /^\[\[?([^\]]+)\]\]?$/.exec(line);
    if (header) {
      section = header[1].trim().toLowerCase();
      mode = undefined;
      lock = undefined;
      if (section === "tool.pytest.ini_options") add("pytest", num, "configuration");
      continue;
    }
    const pair = keyValue.exec(line);
    if (lockTOML.test(lower)) {
      if (!pair || !["package", "packages"].includes(section)) continue;
      const v = pair[2].replace(/^['"]|['"]$/g, "");
      if (pair[1] === "name") lock = add(v, num, "locked");
      if (pair[1] === "version" && lock && versionPattern.test(v)) lock.version = v;
      continue;
    }
    if (lower === "setup.cfg") {
      if (pair && section === "options" && pair[1] === "install_requires") mode = "manifest";
      else if (pair && section === "options.extras_require") mode = "optional";
      else if (!/^\s/.test(raw)) mode = undefined;
      if (mode)
        for (const spec of (pair && (!/^\s/.test(raw) || section === "options.extras_require")
          ? pair[2]
          : line
        ).split(/,\s*(?=[A-Za-z])/))
          add(spec, num, mode);
      continue;
    }
    if (lower === "pipfile" || lower === "pyproject.toml") {
      if (
        pair &&
        /^(?:packages|dev-packages|tool\.poetry(?:\.group\.[^.]+)?\.(?:dev-)?dependencies)$/.test(
          section,
        )
      ) {
        const ver = /^(?:.*\bversion\s*=\s*)?["']([^"']+)["']/.exec(pair[2])?.[1] ?? "";
        add(
          pair[1] + (versionPattern.test(ver) ? " " + ver : ""),
          num,
          /dev|group/.test(section)
            ? "development"
            : /\boptional\s*=\s*true/.test(pair[2])
              ? "optional"
              : "manifest",
        );
        continue;
      }
      if (pair) {
        mode =
          section === "project" && pair[1] === "dependencies"
            ? "manifest"
            : section === "project.optional-dependencies"
              ? "optional"
              : section === "dependency-groups"
                ? "development"
                : undefined;
      }
      if (mode) {
        const values = pair?.[2] ?? line;
        for (const m of values.matchAll(quote))
          add(m[2], num, mode, raw.indexOf(values) + m.index + 2);
        if (/\]\s*,?$/.test(values)) mode = undefined;
      }
      continue;
    }
    if (!line.startsWith("-"))
      add(line, num, /(dev|test)/i.test(filename) ? "development" : "manifest");
  }
}
