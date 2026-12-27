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
import { objectivecProfile } from "./definitions/objectivec";
import { haskellProfile } from "./definitions/haskell";
import { scalaProfile } from "./definitions/scala";
import { delphiProfile } from "./definitions/delphi";
import { fortranProfile } from "./definitions/fortran";
import { erlangProfile } from "./definitions/erlang";
import { juliaProfile } from "./definitions/julia";
import { clojureProfile } from "./definitions/clojure";
import { gleamProfile } from "./definitions/gleam";
import { adaProfile } from "./definitions/ada";
import { fsharpProfile } from "./definitions/fsharp";
import { ocamlProfile } from "./definitions/ocaml";
import { cobolProfile } from "./definitions/cobol";
import { prologProfile } from "./definitions/prolog";
import { solidityProfile } from "./definitions/solidity";
import { mojoProfile } from "./definitions/mojo";
import { odinProfile } from "./definitions/odin";
import { elmProfile } from "./definitions/elm";
import { dProfile } from "./definitions/d";
import { nimProfile } from "./definitions/nim";
import { crystalProfile } from "./definitions/crystal";
import { haxeProfile } from "./definitions/haxe";
import { vProfile } from "./definitions/v";
import { tclProfile } from "./definitions/tcl";
import { awkProfile } from "./definitions/awk";
import { abapProfile } from "./definitions/abap";
import { apexProfile } from "./definitions/apex";
import { sasProfile } from "./definitions/sas";
import { verilogProfile } from "./definitions/verilog";
import { vhdlProfile } from "./definitions/vhdl";
import { coffeescriptProfile } from "./definitions/coffeescript";
import { rescriptProfile } from "./definitions/rescript";
import { purescriptProfile } from "./definitions/purescript";
import { racketProfile } from "./definitions/racket";
import { rakuProfile } from "./definitions/raku";
import { smlProfile } from "./definitions/sml";
import { starlarkProfile } from "./definitions/starlark";
import { cmakeProfile } from "./definitions/cmake";
import { glslProfile } from "./definitions/glsl";
import { hlslProfile } from "./definitions/hlsl";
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
  objectivecProfile,
  haskellProfile,
  scalaProfile,
  delphiProfile,
  fortranProfile,
  erlangProfile,
  juliaProfile,
  clojureProfile,
  gleamProfile,
  adaProfile,
  fsharpProfile,
  ocamlProfile,
  cobolProfile,
  prologProfile,
  solidityProfile,
  mojoProfile,
  odinProfile,
  elmProfile,
  dProfile,
  nimProfile,
  crystalProfile,
  haxeProfile,
  vProfile,
  tclProfile,
  awkProfile,
  abapProfile,
  apexProfile,
  sasProfile,
  verilogProfile,
  vhdlProfile,
  coffeescriptProfile,
  rescriptProfile,
  purescriptProfile,
  racketProfile,
  rakuProfile,
  smlProfile,
  starlarkProfile,
  cmakeProfile,
  glslProfile,
  hlslProfile,
];
const byId = new Map(profiles.map((p) => [p.id, p]));
const byExtension = new Map(profiles.flatMap((p) => p.extensions.map((e) => [e, p.id] as const)));
const byFilename = new Map(
  profiles.flatMap((p) => (p.filenames ?? []).map((name) => [name, p.id] as const)),
);
const signatures = new Map<string, Array<[RegExp, LanguageId]>>();
const commands = new Map<string, LanguageId>();
for (const profile of profiles) {
  for (const [ext, re] of Object.entries(profile.claims ?? {})) {
    const checks = signatures.get(ext) ?? [];
    checks.push([re, profile.id]);
    signatures.set(ext, checks);
  }
  if (profile.interpreter) commands.set(profile.interpreter, profile.id);
}
export const interpreterLanguage = (program: string) => commands.get(program);
const loaded = new Map<LanguageId, Rules>();
export function languageProfile(id: LanguageId) {
  return byId.get(id === "jsx" ? "javascript" : id === "tsx" ? "typescript" : id);
}
export function languageName(id: LanguageId) {
  if (id === "jsx" || id === "tsx") return id.toUpperCase();
  return languageProfile(id)?.name ?? id;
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
  const exact = byFilename.get(name);
  if (exact) return exact;
  const checks = signatures.get(extension);
  if (checks && source) {
    const start = source.slice(0, 16384);
    const match = checks.find(([re]) => re.test(start));
    if (match) return match[1];
  }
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
  if (!extension && source?.startsWith("#!")) {
    const header = source.slice(2, 258).split("\n")[0];
    const command = header
      .trim()
      .replace(/^.*\//, "")
      .replace(/^env\s+(?:-S\s+)?/, "")
      .split(/\s/)[0];
    const runtime = interpreterLanguage(command);
    if (runtime) return runtime;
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
