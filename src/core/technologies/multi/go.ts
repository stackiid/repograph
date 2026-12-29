import { alias, token, type Reader } from "./source";
import { eachLine, type MetadataReader } from "./declarations";
const modules = new Map([
  ["github.com/gin-gonic/gin", "gin"],
  ["gorm.io/gorm", "gorm"],
  ["github.com/spf13/cobra", "cobra"],
]);
function product(path: string) {
  for (const [name, id] of modules) if (token(path, name, "/")) return id;
  return "";
}
const names: Record<string, string[]> = {
  gin: [
    "Default",
    "New",
    "Engine",
    "Context",
    "HandlerFunc",
    "SetMode",
    "H",
    "RouterGroup",
    "Recovery",
    "Logger",
    "WrapH",
  ],
  gorm: ["Open", "Model", "Config", "DB", "Dialector", "ErrRecordNotFound", "Session", "DeletedAt"],
  cobra: [
    "Command",
    "ExecuteContext",
    "OnInitialize",
    "ExactArgs",
    "MinimumNArgs",
    "NoArgs",
    "MaximumNArgs",
    "CheckErr",
  ],
};
export const go: Reader = ({ state, code, literal, emit }) => {
  const start = /\bimport\s*\(/.exec(code);
  if (start) state.set("block", "1");
  if (state.has("block") || /\bimport\b/.test(code)) {
    for (const m of code.matchAll(/(?:\bimport\s+|^|[(;])\s*(?:(?!import\b)([\w.]+)\s+)?"/g)) {
      const at = m.index + m[0].length - 1;
      const path = literal(at),
        id = product(path);
      if (!id) continue;
      const key = m[1] || path.split("/").pop()!;
      if (key === ".") for (const name of names[id]) state.set("dot:" + name, path);
      else if (key !== "_") state.set("pkg:" + key, path);
      emit(id, at, m[1] ? "alias" : "import", { ...alias(m[1]), modulePath: path });
    }
    if (code.includes(")")) state.delete("block");
  }
  for (const m of code.matchAll(/\b(\w+)\s*\.\s*(\w+)|\b([A-Z]\w*)\b/g)) {
    const path = state.get(m[3] ? "dot:" + m[3] : "pkg:" + m[1]);
    if (!path) continue;
    const id = product(path);
    if (!names[id].includes(m[2] || m[3])) continue;
    const after = code.slice(m.index + m[0].length, m.index + m[0].length + 32);
    emit(id, m.index, /^\s*\(/.test(after) ? "call" : "member", { modulePath: path });
  }
};
export const goMod: MetadataReader = (_, text, add, root) => {
  let section = "";
  const deps: [string, number, string, boolean][] = [];
  eachLine(text, (line, at) => {
    const header = /^\s*(require|replace)\s*\(/.exec(line);
    if (header) {
      section = header[1];
      return;
    }
    if (/^\s*\)/.test(line)) {
      section = "";
      return;
    }
    const m = /^\s*(?:(require|replace|module)\s+)?([.\w/-]+)\s*(.*)$/.exec(line);
    if (!m) return;
    const op = m[1] || section,
      path = m[2],
      rest = m[3];
    if (op === "module" || (op === "replace" && /=>\s*(?:\.{1,2}\/|\/)/.test(rest)))
      root.local.add(path);
    if (op === "require" && /^v\d/.test(rest) && modules.has(path))
      deps.push([
        path,
        at + line.indexOf(path),
        rest.split(/\s+/)[0],
        /\/\/\s*indirect\b/.test(line),
      ]);
  });
  for (const [path, at, v, indirect] of deps)
    if (!root.local.has(path)) add(product(path), at, v, indirect ? "locked" : "manifest");
};
