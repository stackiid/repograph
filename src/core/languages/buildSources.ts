import type { LanguageId } from "../contracts/types";
import type { ScanLine } from "./profile";

// Only literal source arguments are safe to map without running the build tool.
const sources: Record<string, LanguageId> = {
  c: "c",
  cc: "cpp",
  cpp: "cpp",
  cxx: "cpp",
  hpp: "cpp",
  hxx: "cpp",
  hh: "cpp",
  m: "objectivec",
  mm: "objectivec",
  swift: "swift",
  f: "fortran",
  f90: "fortran",
  f95: "fortran",
  vert: "glsl",
  frag: "glsl",
  glsl: "glsl",
  hlsl: "hlsl",
  hlsli: "hlsl",
  s: "assembly",
  asm: "assembly",
};
export function targetSources({ state, code, literal, link }: ScanLine) {
  const head = /^\s*(?:add_library|add_executable|target_sources)\s*\(/i.exec(code);
  if (!head && !state.has("target")) return;
  if (head) state.set("target", "name");
  const start = head?.[0].length ?? 0;
  for (const m of code.slice(start).matchAll(/"|[^"\s();]+|\)/g)) {
    const pos = start + m.index!;
    if (m[0] === ")") {
      state.delete("target");
      break;
    }
    if (state.get("target") === "name") {
      state.set("target", "sources");
      continue;
    }
    const text = m[0] === '"' ? literal(pos) : m[0];
    const path = text.replace(/^\$\{CMAKE_CURRENT_(LIST|SOURCE)_DIR\}\//, "");
    const ext = /\.([a-z0-9]+)$/i.exec(path)?.[1];
    if (!ext) continue;
    const lang = ext === "C" ? "cpp" : sources[ext.toLowerCase()];
    if (!lang || typeof lang !== "string") continue;
    if (/[$*?]/.test(path)) link("<computed source>", "dynamic", pos);
    else link(path, "path", pos, "import", lang);
  }
}
