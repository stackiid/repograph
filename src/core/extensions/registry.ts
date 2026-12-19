import { API_VERSION, type Extension } from "./contracts";
import { record } from "../contracts/guards";
const languages = new Set([
  "typescript",
  "tsx",
  "javascript",
  "jsx",
  "python",
  "java",
  "go",
  "json",
  "css",
  "markdown",
  "html",
  "other",
]);
export function registerExtensions(candidates: readonly Extension[]) {
  const installed: Extension[] = [],
    rejected: string[] = [],
    ids = new Set<string>(),
    claimed = new Set<string>();
  for (const [index, ext] of candidates.entries()) {
    try {
      if (
        ext.api !== API_VERSION ||
        typeof ext.id !== "string" ||
        !/^[a-z][a-z0-9-]{0,47}$/.test(ext.id) ||
        ids.has(ext.id) ||
        typeof ext.title !== "string" ||
        !ext.title.trim() ||
        ext.title.length > 100
      )
        throw Error();
      if (ext.kind === "parser") {
        const p = ext.adapter,
          ls = p.supportedLanguages;
        if (
          p.id !== ext.id ||
          !Array.isArray(ls) ||
          !ls.length ||
          new Set(ls).size !== ls.length ||
          ls.some((l) => !languages.has(l) || claimed.has(l)) ||
          typeof p.parseFile !== "function" ||
          !record(p.capabilities) ||
          typeof p.displayName !== "string" ||
          typeof p.limitations !== "string"
        )
          throw Error();
        ls.forEach((l) => claimed.add(l));
      } else if (
        !["analyzer", "overlay", "exporter"].includes(ext.kind) ||
        typeof ext.run !== "function"
      )
        throw Error();
      ids.add(ext.id);
      installed.push(ext);
    } catch {
      rejected.push(
        "Skipped registration " +
          (index + 1) +
          ". Check API version, declaration, ID and language ownership.",
      );
    }
  }
  return { installed, rejected };
}
