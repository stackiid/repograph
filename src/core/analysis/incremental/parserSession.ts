import { MemberCache } from "../../archive/memberCache";
import {
  parseWithRecovery,
  type ParserAdapter,
  type ParsedFileResult,
} from "../../parsers/adapterRegistry";
import type { AnalysisOptions, LanguageId } from "../../contracts/types";
import type { ExtractedRawFile } from "../../archive/zipReader";
import { checkCancellation } from "../../diagnostics/operationError";

type Entry = {
  path: string;
  source: string;
  adapter: string;
  language: LanguageId;
  fingerprint: number;
  parsed: ParsedFileResult;
  seal: number;
  size: number;
};
export interface CacheState {
  version: 1;
  environment: string;
  entries: Map<string, Entry>;
}
export interface ReuseStats {
  parsed: number;
  reused: number;
  reason: string;
}
const units = 16 * 1024 * 1024;
function fingerprint(text: string) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return hash >>> 0;
}
function environment(files: ExtractedRawFile[], options: AnalysisOptions) {
  const configs = files
    .filter((f) =>
      /(^|\/)([jt]sconfig[^/]*\.json|vite\.config\.[cm]?[jt]s|package\.json|go\.mod|pyproject\.toml|requirements[^/]*|pipfile(?:\.lock)?|setup\.cfg|poetry\.lock|uv\.lock|pom\.xml)$/i.test(
        f.path,
      ),
    )
    .map((f) => [f.path, f.content])
    .sort(([a], [b]) => (a ?? "").localeCompare(b ?? ""));
  return JSON.stringify(["lexical-worker-2", options, configs]);
}
// The cache is private to one analysis session. No snapshot or IndexedDB payload
// can seed it. The checksum catches accidental mutation, not malicious forgery.
function rejection(previous: CacheState | undefined, env: string, signal?: AbortSignal) {
  if (!previous) return "No parser cache";
  if (previous.version !== 1 || previous.environment !== env)
    return "Configuration or analysis options changed";
  try {
    for (const [path, entry] of previous.entries) {
      checkCancellation(signal);
      const serialized = JSON.stringify(entry.parsed);
      if (
        path !== entry.path ||
        entry.fingerprint !== fingerprint(entry.source) ||
        entry.size !== serialized.length ||
        entry.seal !== fingerprint(serialized)
      )
        return "Parser cache failed validation";
    }
  } catch {
    checkCancellation(signal);
    return "Parser cache failed validation";
  }
  return "";
}
export class ParserSession {
  readonly archive = new MemberCache();
  stats: ReuseStats = { parsed: 0, reused: 0, reason: "No parser cache" };
  private committed?: CacheState;
  private next?: CacheState;
  private budget = 0;
  constructor(
    previous?: CacheState,
    private readonly maxUnits = units,
  ) {
    this.committed = previous;
  }
  begin(files: ExtractedRawFile[], options: AnalysisOptions, signal?: AbortSignal) {
    const env = environment(files, options);
    const reason = rejection(this.committed, env, signal);
    if (reason) this.committed = undefined;
    this.stats = { parsed: 0, reused: 0, reason };
    this.budget = Math.min(units, this.maxUnits) - env.length;
    this.next = this.budget > 0 ? { version: 1, environment: env, entries: new Map() } : undefined;
  }
  parse(adapter: ParserAdapter, path: string, source: string, language: LanguageId) {
    const entry = this.committed?.entries.get(path);
    if (
      entry &&
      entry.adapter === adapter.id &&
      entry.language === language &&
      entry.source === source
    ) {
      this.remember(entry);
      this.stats.reused++;
      return structuredClone(entry.parsed);
    }
    const parsed = parseWithRecovery(adapter, path, source, language);
    this.stats.parsed++;
    // Skip a large file without losing other valid entries. Defer cloning
    // and checksum work until the retained entry will fit.
    if (this.next && !parsed.hadFatalSyntaxError && source.length + path.length < this.budget) {
      const serialized = JSON.stringify(parsed);
      if (source.length + path.length + serialized.length > this.budget) return parsed;
      const copy = structuredClone(parsed);
      this.remember({
        path,
        language,
        adapter: adapter.id,
        source,
        fingerprint: fingerprint(source),
        parsed: copy,
        seal: fingerprint(serialized),
        size: serialized.length,
      });
    }
    return parsed;
  }
  private remember(entry: Entry) {
    if (!this.next) return;
    const cost = entry.source.length + entry.path.length + entry.size;
    if (cost > this.budget) return;
    this.budget -= cost;
    this.next.entries.set(entry.path, entry);
  }
  commit() {
    this.committed = this.next;
    this.next = undefined;
    return this.committed;
  }
}
