import { swift, swiftPackage } from "./swift";
import { dart, pubspec } from "./dart";
import { native, cmake } from "./native";
import { r, description } from "./r";
import { go, goMod } from "./go";
import { cargo, rust } from "./rust";
import { php, composer } from "./php";
import { ruby, gems } from "./ruby";
import type { Reader, Signal } from "./source";
import type { MetadataReader } from "./declarations";
import { managedManifest, managedSource } from "./jvm";
import { lexer } from "../../languages/lexer";
import { sourceLines } from "../../source/lines";

export interface Family {
  languages: string[];
  metadata: RegExp;
  read: MetadataReader;
  source: Reader;
}
export const families: Family[] = [
  { languages: ["swift"], metadata: /^Package\.swift$/, read: swiftPackage, source: swift },
  { languages: ["dart"], metadata: /^pubspec\.(?:yaml|lock)$/, read: pubspec, source: dart },
  {
    languages: ["c", "cpp"],
    metadata: /^(?:CMakeLists\.txt|.+\.cmake)$/,
    read: cmake,
    source: native,
  },
  { languages: ["r"], metadata: /^DESCRIPTION$/, read: description, source: r },
  { languages: ["go"], metadata: /^go\.mod$/, read: goMod, source: go },
  { languages: ["rust"], metadata: /^Cargo\.(?:toml|lock)$/, read: cargo, source: rust },
  { languages: ["php"], metadata: /^composer\.(?:json|lock)$/, read: composer, source: php },
  {
    languages: ["ruby"],
    metadata: /^(?:Gemfile(?:\.lock)?|.+\.gemspec)$/,
    read: gems,
    source: ruby,
  },
  {
    languages: ["java", "kotlin"],
    metadata: /^(?:pom\.xml|build\.gradle(?:\.kts)?)$/,
    read: managedManifest,
    source: managedSource,
  },
  { languages: ["csharp"], metadata: /\.csproj$/i, read: managedManifest, source: managedSource },
];
export const forLanguage = new Map(
  families.flatMap((f) => f.languages.map((l) => [l, f] as const)),
);
export function sourceReader(language: string, events: Signal[]) {
  const family = forLanguage.get(language);
  if (!family) return;
  const state = new Map<string, string>();
  return (code: string, literal: (at: number) => string, line: number) => {
    if (events.length >= 4097) return;
    family.source({
      code,
      line,
      language,
      state,
      literal,
      emit(id, at, rule, meta) {
        if (events.length < 4097 && at >= 0)
          events.push({ id, rule, line, column: at + 1, ...meta });
      },
    });
  };
}
// Java and Go are tree-based adapters. Reuse the comment and literal mask for these two.
export function treeSignals(language: string, source: string) {
  const events: Signal[] = [];
  const feed = sourceReader(language, events);
  if (!feed) return [];
  const reader = lexer({
    comments: ["//"],
    blocks: [["/*", "*/"], language === "java" ? ['"""', '"""'] : ["`", "`"]],
    keywords: "",
    scan: () => {},
  });
  let line = 0;
  for (const raw of sourceLines(source)) {
    line++;
    if (events.length > 4096) break;
    const { code, literal } = reader.line(raw);
    if (code.length <= 16384 && code.trim()) feed(code, literal, line);
  }
  return events;
}
