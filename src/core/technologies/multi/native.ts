import type { Reader } from "./source";
import type { MetadataReader } from "./declarations";
export const native: Reader = ({ language, code, literal, state, emit }) => {
  const inc = /^\s*#\s*include\s*(?:<([^>]+)>|")/.exec(code);
  if (inc) {
    const at = inc[0].search(/[<"]/),
      header = inc[1] ?? literal(at);
    const id = /^(?:SDL[23]\/)?SDL(?:_\w+)?\.h$/.test(header)
      ? "sdl"
      : language !== "cpp"
        ? ""
        : /^boost\/[\w./-]+$/.test(header)
          ? "boost"
          : /^(?:Qt(?:Core|Widgets|Gui|Quick|Network|Test|Qml|OpenGL|Concurrent|Sql)?(?:\/\w+(?:\.h)?)?|Q[A-Z]\w*)$/.test(
                header,
              )
            ? "qt"
            : "";
    if (id) {
      state.set(id, header);
      emit(id, at, "import", { modulePath: header });
    }
    return;
  }
  for (const m of code.matchAll(
    /\b(?:Q(?:Application|MainWindow|CoreApplication|GuiApplication|Widget|Label|Object|PushButton|String|Timer|Dialog|Vector|List|File|Debug|Url|NetworkAccessManager|_OBJECT)|qDebug|boost\s*::\s*\w+|SDL_\w+)\b/g,
  )) {
    const id = m[0].startsWith("boost") ? "boost" : m[0].startsWith("SDL_") ? "sdl" : "qt";
    const header = state.get(id);
    if (!header) continue;
    const after = code.slice(m.index + m[0].length, m.index + m[0].length + 50);
    emit(id, m.index, /^\s*\(/.test(after) ? "call" : "member", { modulePath: header });
  }
};
export const cmake: MetadataReader = (_, source, add) => {
  const s = source.replace(/#\[\[[\s\S]*?\]\]|#[^\r\n]*|"(?:[^"\\]|\\.)*"/g, (t) =>
    " ".repeat(t.length),
  );
  for (const m of s.matchAll(
    /\bfind_package\s*\(\s*(Qt[56]?|Boost|SDL[23]?)\b(?:\s+([\d.]+))?/gi,
  )) {
    const key = m[1].toLowerCase();
    add(
      key.startsWith("qt") ? "qt" : key.startsWith("sdl") ? "sdl" : "boost",
      m.index + m[0].indexOf(m[1]),
      m[2],
    );
  }
};
