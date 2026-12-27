import type { ScanLine } from "./profile";
// Shared preprocessor forms. The resolver still scopes includes by shader language.
export function scanShader({ code, link, define, literal }: ScanLine) {
  const inc = /^\s*#\s*include\s*(?:"|<([^>]+)>)/.exec(code);
  if (inc) {
    const at = inc[1] ? inc[0].indexOf("<") + 1 : inc[0].length - 1;
    const v = inc[1] || literal(at);
    if (v) link(v, inc[1] ? "library" : "path", at);
    return;
  }
  if (/^\s*#\s*include\b/.test(code)) {
    link("<macro include>", "dynamic");
    return;
  }
  const decl = /^\s*(struct|cbuffer|tbuffer|#\s*define)\s+(\w+)/.exec(code);
  if (decl)
    define(decl[2], decl[1].startsWith("#") ? "variable" : "type", decl[0].length - decl[2].length);
  const fn =
    /^\s*(?:(?:static|inline|const|precise|lowp|highp|mediump)\s+)*(?!return\b|if\b|while\b|else\b)\w+\s+(\w+)\s*\(/.exec(
      code,
    );
  if (fn) define(fn[1], "function", fn[0].lastIndexOf(fn[1]));
  const uniform =
    /^\s*(?:layout\s*\([^)]*\)\s*)?(?:uniform|in|out|varying|attribute|const|static)\s+\w+\s+(\w+)/.exec(
      code,
    );
  if (uniform) define(uniform[1], "variable", uniform[0].length - uniform[1].length);
}
