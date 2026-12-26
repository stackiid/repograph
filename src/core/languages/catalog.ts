import { javascriptProfile } from "./definitions/javascript";
import { sqlProfile } from "./definitions/sql";
import { pythonProfile } from "./definitions/python";
import { shellProfile } from "./definitions/shell";
import { typescriptProfile } from "./definitions/typescript";
import { javaProfile } from "./definitions/java";
import { csharpProfile } from "./definitions/csharp";
import { powershellProfile } from "./definitions/powershell";
import { cppProfile } from "./definitions/cpp";
import { cProfile } from "./definitions/c";
import { rustProfile } from "./definitions/rust";
import { phpProfile } from "./definitions/php";
import { goProfile } from "./definitions/go";
import { kotlinProfile } from "./definitions/kotlin";
import { luaProfile } from "./definitions/lua";
import { assemblyProfile } from "./definitions/assembly";
import { swiftProfile } from "./definitions/swift";
import { rubyProfile } from "./definitions/ruby";
import { dartProfile } from "./definitions/dart";
import { rProfile } from "./definitions/r";
import { nixProfile } from "./definitions/nix";
import { gdscriptProfile } from "./definitions/gdscript";
import { vbnetProfile } from "./definitions/vbnet";
import { vbaProfile } from "./definitions/vba";
import { groovyProfile } from "./definitions/groovy";
import { perlProfile } from "./definitions/perl";
import { matlabProfile } from "./definitions/matlab";
import { zigProfile } from "./definitions/zig";
import { lispProfile } from "./definitions/lisp";
import { elixirProfile } from "./definitions/elixir";
import type { LanguageId } from "../contracts/types";
import type { Profile, Rules } from "./profile";
export const profiles: readonly Profile[] = [
  javascriptProfile,
  sqlProfile,
  pythonProfile,
  shellProfile,
  typescriptProfile,
  javaProfile,
  csharpProfile,
  powershellProfile,
  cppProfile,
  cProfile,
  rustProfile,
  phpProfile,
  goProfile,
  kotlinProfile,
  luaProfile,
  assemblyProfile,
  swiftProfile,
  rubyProfile,
  dartProfile,
  rProfile,
  nixProfile,
  gdscriptProfile,
  vbnetProfile,
  vbaProfile,
  groovyProfile,
  perlProfile,
  matlabProfile,
  zigProfile,
  lispProfile,
  elixirProfile,
];
const byId = new Map(profiles.map((p) => [p.id, p]));
const byExtension = new Map(profiles.flatMap((p) => p.extensions.map((e) => [e, p.id] as const)));
const loaded = new Map<LanguageId, Rules>();
export function languageProfile(id: LanguageId) {
  return byId.get(id === "jsx" ? "javascript" : id === "tsx" ? "typescript" : id);
}
export function rulesFor(id: LanguageId) {
  if (!loaded.has(id)) {
    const factory = byId.get(id)?.rules;
    if (factory) loaded.set(id, factory());
  }
  return loaded.get(id);
}
export function detect(
  path: string,
  extension: string,
  source?: string | null,
): LanguageId | undefined {
  const name = path.split("/").pop() ?? "";
  if (/^\.Rprofile$/i.test(name)) return "r";
  if (name === "Jenkinsfile") return "groovy";
  if (name.endsWith(".zig.zon")) return "zig";
  if (/^(\.bash(rc|_profile|_login)|\.zshrc|\.profile|bashrc)$/.test(name)) return "shell";
  if (
    name.endsWith(".C") ||
    name.endsWith(".H") ||
    (extension === ".h" &&
      /\b(namespace|template|class|constexpr)\b|std::/.test(source?.slice(0, 8192) ?? ""))
  )
    return "cpp";
  if (/^(Gemfile|Rakefile|Podfile|Vagrantfile)$/.test(name)) return "ruby";
  if (
    extension === ".m" &&
    /^\s*(@(interface|implementation)|#import)/m.test(source?.slice(0, 8192) ?? "")
  )
    return "other";
  if (!extension && source?.startsWith("#!")) {
    const header = source.slice(2, 258).split("\n")[0];
    const matches: [RegExp, LanguageId][] = [
      [/\b(?:ba|k|z|da)?sh\b/, "shell"],
      [/\bpython[23]?\b/, "python"],
      [/\bnode\b/, "javascript"],
      [/\bruby\b/, "ruby"],
      [/\bphp\b/, "php"],
      [/\bperl\b/, "perl"],
      [/\blua\b/, "lua"],
      [/\belixir\b/, "elixir"],
      [/\bpwsh\b/, "powershell"],
      [/\bRscript\b/, "r"],
    ];
    return matches.find(([re]) => re.test(header))?.[1];
  }
  return byExtension.get(extension);
}
