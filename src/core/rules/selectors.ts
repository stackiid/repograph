import { normalizeRepoPath } from "../archive/pathUtils";
// A final slash means a directory tree. All other selectors are exact file paths.
export function validSelector(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    value.length > 512 ||
    !value ||
    /[\\*?\x00-\x1f]/.test(value) ||
    value.trim() !== value
  )
    return false;
  const path = value.endsWith("/") ? value.slice(0, -1) : value;
  const result = normalizeRepoPath(path);
  return result.safe && result.normalized === path;
}
export function matches(file: string, selector: string) {
  return selector.endsWith("/") ? file.startsWith(selector) : file === selector;
}
export function selectorsFor(file: string) {
  const candidates = [file];
  for (let i = file.indexOf("/"); i !== -1; i = file.indexOf("/", i + 1))
    candidates.push(file.slice(0, i + 1));
  return candidates;
}
