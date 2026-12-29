import { alias, type Reader } from "./source";
import { eachLine, type MetadataReader } from "./declarations";

function idFor(name: string) {
  if (name === "flutter") return "flutter";
  if (name === "flutter_riverpod" || name === "riverpod" || name === "hooks_riverpod")
    return "riverpod";
  return "";
}
export const dart: Reader = ({ state, code, literal, emit }) => {
  for (const m of code.matchAll(/\b(import|export)\s+"([^;]*)/g)) {
    const at = m.index + m[0].indexOf('"');
    const key = /^package:([\w]+)\/.+/.exec(literal(at))?.[1] ?? "",
      id = idFor(key);
    if (!id) continue;
    const as = /\bas\s+(\w+)/.exec(m[2])?.[1];
    emit(id, at, as ? "alias" : "import", { ...alias(as), modulePath: key });
    if (m[1] === "import") state.set(id + ":" + (as ?? ""), key);
  }
  for (const m of code.matchAll(
    /\b(?:(\w+)\.)?(runApp|MaterialApp|CupertinoApp|StatelessWidget|StatefulWidget|Widget|BuildContext|Scaffold|Text|WidgetsFlutterBinding|[A-Za-z]*(?:Notifier|Future|Stream|State)?Provider|ProviderScope|ConsumerWidget|ConsumerStatefulWidget|WidgetRef|Ref|Consumer)\b/g,
  )) {
    const id = /Provider|Consumer|Ref$/.test(m[2]) ? "riverpod" : "flutter";
    const dep = state.get(id + ":" + (m[1] ?? ""));
    if (!dep) continue;
    emit(
      id,
      m.index,
      /\bextends\s*$/.test(code.slice(Math.max(m.index - 32, 0), m.index))
        ? "base"
        : m[2] === "runApp"
          ? "call"
          : "member",
      { modulePath: dep },
    );
  }
};
export const pubspec: MetadataReader = (name, text, add, root) => {
  let section = "",
    indent = 0;
  const entries: [string, number, string, string][] = [];
  eachLine(text, (line, pos) => {
    const raw = line.replace(/#.*/, "");
    if (!raw.trim()) return;
    if (/^\S/.test(raw)) {
      section =
        /^(dependencies|dev_dependencies|dependency_overrides|packages):\s*$/.exec(raw)?.[1] ?? "";
      const local = /^name:\s*([\w-]+)/.exec(raw);
      if (local && name === "pubspec.yaml") root.local.add(local[1]);
      indent = 0;
      return;
    }
    if (!section) return;
    const m = /^(\s+)([\w-]+):\s*(.*)$/.exec(raw);
    if (!m) return;
    if (!indent) indent = m[1].length;
    if (m[1].length === indent) entries.push([m[2], pos + indent, m[3], section]);
    else if (entries.length && m[1].length > indent)
      entries[entries.length - 1][2] += " " + raw.trim();
  });
  for (const [key, , v] of entries) if (/\bpath\s*:/.test(v)) root.local.add(key);
  for (const [key, at, value, kind] of entries) {
    if (!idFor(key) || root.local.has(key)) continue;
    const v = /(?:version:\s*|^)\s*["']?([~^<>=\d. ]+\d)/.exec(value)?.[1];
    add(
      idFor(key),
      at,
      v,
      name === "pubspec.lock" ? "locked" : kind === "dev_dependencies" ? "development" : "manifest",
    );
  }
};
