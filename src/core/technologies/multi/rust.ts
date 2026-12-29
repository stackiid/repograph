import { alias, mask, type Reader } from "./source";
import { eachLine, type MetadataReader } from "./declarations";

const apis = new Map([
  [
    "tokio",
    new Set([
      "main",
      "test",
      "spawn",
      "spawn_blocking",
      "runtime",
      "task",
      "time",
      "sync",
      "net",
      "fs",
      "io",
      "join",
      "select",
      "Runtime",
      "Builder",
      "sleep",
      "TcpListener",
      "TcpStream",
    ]),
  ],
  [
    "serde",
    new Set([
      "Serialize",
      "Deserialize",
      "Serializer",
      "Deserializer",
      "ser",
      "de",
      "serde",
      "DeserializeOwned",
    ]),
  ],
  [
    "axum",
    new Set([
      "Router",
      "routing",
      "Json",
      "extract",
      "response",
      "serve",
      "middleware",
      "Extension",
      "State",
      "IntoResponse",
      "get",
      "post",
      "put",
      "delete",
      "patch",
      "Path",
      "Query",
    ]),
  ],
]);
export function crateProduct(pkg: string, method?: string) {
  const set = apis.get(pkg);
  return set && (!method || set.has(method)) ? pkg : "";
}
export const rust: Reader = ({ code, state, emit }) => {
  for (const m of code.matchAll(/\bmod\s+(\w+)\b/g)) state.set("local:" + m[1], "1");
  for (const m of code.matchAll(
    /\b(?:use|extern\s+crate)\s+(?:::)?(\w+)(?:::(.*?))?(?:\s+as\s+(\w+))?\s*;/g,
  )) {
    const dep = m[1];
    if (
      ["std", "core", "super", "self", "crate", "alloc"].includes(dep) ||
      state.has("local:" + dep)
    )
      continue;
    emit("", m.index + m[0].indexOf(dep), m[3] ? "alias" : "import", {
      dependency: dep,
      ...alias(m[3]),
    });
    const path = m[2] || "";
    if (!path) state.set(m[3] || dep, dep);
    for (const name of path.replace(/[{}]/g, "").split(",")) {
      const leaf = /(\w+)(?:\s+as\s+(\w+))?\s*$/.exec(name);
      if (leaf) state.set(m[3] || leaf[2] || leaf[1], dep + ":" + leaf[1]);
    }
    code = code.slice(0, m.index) + mask(m[0]) + code.slice(m.index + m[0].length);
  }
  for (const m of code.matchAll(/\b(\w+)(?:::(\w+))?/g)) {
    const bound = state.get(m[1]);
    if (!bound && !m[2]) continue;
    const [dep, member] = (bound || m[1]).split(":");
    const api = member || m[2];
    if (!api || state.has("local:" + dep) || ["std", "self", "super", "crate"].includes(dep))
      continue;
    const prefix = code.slice(Math.max(0, m.index - 140), m.index);
    const after = code.slice(m.index + m[0].length, m.index + m[0].length + 40);
    const rule = /#\[[^\]]*$/.test(prefix)
      ? "decorator"
      : /^\s*(?:::\w+)*\s*!?\(/.test(after)
        ? "call"
        : "member";
    emit("", m.index, rule, { dependency: dep, api });
  }
};
export const cargo: MetadataReader = (name, text, add, root) => {
  let section = "",
    pkg = "",
    pos = 0,
    value = "",
    lock = "",
    lockAt = 0;
  const flush = () => {
    if (!pkg) return;
    const id = /\bpackage\s*=\s*["']([\w-]+)["']/.exec(value)?.[1] ?? pkg;
    const key = pkg.replace(/-/g, "_");
    if (/\bpath\s*=/.test(value)) {
      root.local.add(key);
      pkg = "";
      return;
    }
    if (id !== pkg) root.aliases.set(key, id);
    const version = /(?:^|\bversion\s*=\s*)["']([^"']+)["']/.exec(value)?.[1];
    if (crateProduct(id))
      add(
        id,
        pos,
        version,
        section === "dev-dependencies"
          ? "development"
          : /\boptional\s*=\s*true/.test(value)
            ? "optional"
            : "manifest",
        key !== id ? key : undefined,
      );
    pkg = "";
  };
  eachLine(text, (line, at) => {
    const raw = line.replace(/#.*/, "").trim();
    if (!raw) return;
    if (name === "Cargo.lock") {
      if (raw === "[[package]]") lock = "";
      const m = /^name\s*=\s*"(\w+)"/.exec(raw);
      if (m) {
        lock = m[1];
        lockAt = at + line.indexOf(lock);
      }
      const v = /^version\s*=\s*"([^"]+)"/.exec(raw);
      if (v && crateProduct(lock)) add(lock, lockAt, v[1], "locked");
      return;
    }
    if (raw.startsWith("[")) {
      flush();
      const header =
        /(?:\[|\.)(dependencies|dev-dependencies|build-dependencies)(?:\.([\w-]+))?\]$/.exec(raw);
      section = header?.[1] ?? "";
      pkg = header?.[2] ?? "";
      pos = at + line.indexOf(pkg);
      value = "";
      return;
    }
    if (!section) return;
    if (pkg) {
      value += " " + raw;
      return;
    }
    const m = /^["']?([\w-]+)["']?\s*=\s*(.+)/.exec(raw);
    if (!m) return;
    pkg = m[1];
    pos = at + line.indexOf(pkg);
    value = m[2];
    flush();
  });
  flush();
};
