import type { Reader } from "./source";
import type { MetadataReader } from "./declarations";
export const swift: Reader = ({ code, emit, state }) => {
  for (const m of code.matchAll(
    /\bimport\s+(?:(?:class|struct|func|enum|protocol)\s+)?(SwiftUI|Alamofire)\b/g,
  )) {
    const id = m[1].toLowerCase();
    state.set(id, "1");
    emit(id, m.index + m[0].lastIndexOf(m[1]), "import");
  }
  if (state.has("swiftui")) {
    for (const m of code.matchAll(
      /\b(View|App|Scene|ViewModifier|Text|Image|WindowGroup|VStack|HStack|NavigationStack|State|Binding|ObservedObject|EnvironmentObject)\b/g,
    )) {
      const before = code.slice(Math.max(0, m.index - 32), m.index);
      if (/[:@]\s*(?:some\s+)?(?:SwiftUI\.)?$/.test(before))
        emit("swiftui", m.index, before.includes("@") ? "decorator" : "base");
      else if (/^\s*\(/.test(code.slice(m.index + m[0].length, m.index + m[0].length + 16)))
        emit("swiftui", m.index, "construct");
    }
  }
  if (state.has("alamofire"))
    for (const m of code.matchAll(
      /\b(?:(?:AF|Alamofire)\s*\.\s*(?:request|download|upload|streamRequest|session)|Session|DataRequest|HTTPHeaders|AFError)\b/g,
    ))
      emit("alamofire", m.index, m[0].includes(".") ? "call" : "member");
};
export const swiftPackage: MetadataReader = (_, source, add) => {
  const text = source.replace(/"(?:[^"\\]|\\.)*"|\/\*[\s\S]*?\*\/|\/\/[^\n\r]*/g, (s) =>
    s.startsWith("/") ? " ".repeat(s.length) : s,
  );
  for (const m of text.matchAll(/\.package\s*\(([^)]{1,2048})\)/g)) {
    if (!/\burl\s*:\s*"https:\/\/github\.com\/Alamofire\/Alamofire(?:\.git)?\/?"/i.test(m[1]))
      continue;
    const v = /(?:from|exact)\s*:\s*"([^"]+)"/.exec(m[1])?.[1];
    add("alamofire", m.index, v);
  }
};
