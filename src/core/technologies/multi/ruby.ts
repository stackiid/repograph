import type { Reader } from "./source";
import { eachLine, type MetadataReader } from "./declarations";
function rubyProduct(name: string) {
  if (/^(?:rails|railties|rails\/(?:all|application))$/.test(name)) return "rails";
  if (/^(?:rspec|rspec-core|rspec-rails|rspec\/(?:core|expectations|rails))$/.test(name))
    return "rspec";
  return "";
}
export const ruby: Reader = ({ code, literal, emit }) => {
  for (const m of code.matchAll(/(?:^|[;\s])require\s*\(?\s*"/g)) {
    const at = m.index + m[0].length - 1,
      id = rubyProduct(literal(at));
    if (id) emit(id, at, "require", { modulePath: id });
  }
  for (const m of code.matchAll(
    /(?:^|[^\w.:])((?:Rails(?:::Application\b|\s*\.\s*(?:application|root|env|configuration)\b))|(?:RSpec\s*\.\s*(?:describe|configure|context|shared_examples|feature)\b))/g,
  )) {
    const rails = m[1].startsWith("Rails");
    emit(
      rails ? "rails" : "rspec",
      m.index + m[0].length - m[1].length,
      m[1].includes("::") ? "base" : "call",
      { modulePath: rails ? "rails" : "rspec" },
    );
  }
};
export const gems: MetadataReader = (name, text, add, root) => {
  let test = false,
    block = false;
  eachLine(text, (line, at) => {
    if (name === "Gemfile.lock") {
      const m = /^    ([\w-]+) \(([^)]+)\)/.exec(line);
      if (m) add(rubyProduct(m[1]), at + 4, m[2], "locked");
      return;
    }
    if (/^=begin\b/.test(line)) block = true;
    if (/^=end\b/.test(line)) block = false;
    if (block) return;
    if (/^\s*group\b.*:(?:development|test)\b/.test(line)) test = true;
    if (/^\s*end\b/.test(line)) test = false;
    const m =
      /^\s*(?:gem|[\w.]+\.add_(?:development_|runtime_)?dependency)\s*\(?\s*(["'])([\w-]+)\1(?:\s*,\s*["']([^"']+)["'])?/.exec(
        line,
      );
    if (!m) return;
    if (/\bpath\s*:/.test(line)) {
      root.local.add(rubyProduct(m[2]) || m[2]);
      return;
    }
    add(
      rubyProduct(m[2]),
      at + line.indexOf(m[2]),
      m[3],
      test || /add_development_dependency|group:\s*:(?:test|development)/.test(line)
        ? "development"
        : "manifest",
    );
  });
};
