import { mask, alias, type Reader } from "./source";
import type { MetadataReader } from "./declarations";
import { record } from "../../contracts/guards";

function namespace(name: string) {
  if (
    /^(?:Illuminate\\(?:Foundation|Support\\Facades|Routing|Database\\Eloquent)|Laravel\\Framework)(?:\\|$)/i.test(
      name,
    )
  )
    return "laravel";
  if (/^Symfony\\(?:Bundle\\FrameworkBundle|Component\\(?:HttpKernel|Routing))(?:\\|$)/i.test(name))
    return "symfony";
  if (/^PHPUnit\\Framework(?:\\|$)/i.test(name)) return "phpunit";
  return "";
}
export const php: Reader = ({ code, state, emit }) => {
  for (const m of code.matchAll(/\buse\s+([^;{}]+);/gi)) {
    for (const item of m[1].matchAll(/(?:^|,)\s*\\?([\w\\]+)(?:\s+as\s+(\w+))?/gi)) {
      const id = namespace(item[1]);
      if (!id) continue;
      state.set(item[2] || item[1].split("\\").pop()!, id);
      emit(
        id,
        m.index + m[0].indexOf(m[1]) + item.index + item[0].indexOf(item[1]),
        item[2] ? "alias" : "import",
        alias(item[2]),
      );
    }
    code = code.slice(0, m.index) + mask(m[0]) + code.slice(m.index + m[0].length);
  }
  for (const m of code.matchAll(/\\?\b[A-Z]\w*(?:\\\w+)*/g)) {
    const word = m[0].replace(/^\\/, "");
    const id = state.get(word.split("\\")[0]) || namespace(word);
    if (!id) continue;
    const before = code.slice(Math.max(0, m.index - 45), m.index);
    const after = code.slice(m.index + m[0].length, m.index + m[0].length + 80);
    if (/\b(?:extends|implements)\s+$/i.test(before)) emit(id, m.index, "base");
    else if (/\bnew\s+$/i.test(before)) emit(id, m.index, "construct");
    else if (/^\s*::\s*\w+\s*\(/.test(after)) emit(id, m.index, "call");
    else if (/^\s*::/.test(after)) emit(id, m.index, "member");
    else if (/#\[\s*$/.test(before)) emit(id, m.index, "decorator");
  }
};
const products = new Map([
  ["laravel/framework", "laravel"],
  ["symfony/framework-bundle", "symfony"],
  ["symfony/symfony", "symfony"],
  ["phpunit/phpunit", "phpunit"],
]);
export const composer: MetadataReader = (name, source, add) => {
  const data: unknown = JSON.parse(source);
  if (!record(data)) return;
  if (name === "composer.lock") {
    for (const key of ["packages", "packages-dev"]) {
      const list = data[key];
      if (!Array.isArray(list)) continue;
      for (const dep of list)
        if (record(dep) && typeof dep.name === "string") {
          const id = products.get(dep.name);
          if (id)
            add(
              id,
              source.indexOf(dep.name),
              typeof dep.version === "string" ? dep.version : undefined,
              "locked",
            );
        }
    }
    return;
  }
  // Keep section and key positions while ignoring scripts, examples and nested projects.
  let depth = 0,
    section = "",
    key = "";
  for (const m of source.matchAll(/"(?:[^"\\]|\\.)*"\s*:|"(?:[^"\\]|\\.)*"|[{}[\]]/g)) {
    const value = m[0];
    if (value.endsWith(":")) {
      key = JSON.parse(value.slice(0, -1));
      if (depth === 2 && ["require", "require-dev"].includes(section)) {
        const deps = data[section],
          id = products.get(key);
        const version = record(deps) ? deps[key] : null;
        if (id && typeof version === "string")
          add(id, m.index + 1, version, section === "require-dev" ? "development" : "manifest");
      }
    } else if (value === "{" || value === "[") {
      if (depth === 1) section = key;
      depth++;
    } else if (value === "}" || value === "]") depth--;
  }
};
