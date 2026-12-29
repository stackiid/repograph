import { multiIndex } from "./multi/index";
import { javascriptIndex } from "./javascript/workspaces";
import { javascriptFacts } from "./javascript/analyze";
import type { UnresolvedImportRecord, FileNode, DiagnosticItem } from "../contracts/types";
import type { TechnologyFinding } from "../contracts/technologies";
import type { ParsedFileResult } from "../parsers/adapterContract";
import { packageIndex, isDependencyFile } from "./packages";
import { manifestFacts, includeLine } from "./python/manifests";
import { normalizeRepoPath } from "../archive/pathUtils";

// Resolve local requirement includes once. A queue and visited set bound cycles.
function dependencyPaths(nodes: FileNode[], text: Record<string, string>) {
  const paths = new Set(nodes.filter(isDependencyFile).map((n) => n.path));
  for (const path of paths) {
    if (!/\.txt$|\.in$|requirements$/i.test(path)) continue;
    for (const line of (text[path] ?? "").split(/\r?\n/)) {
      const spec = includeLine.exec(line.trim())?.[1];
      if (!spec || !/\.(?:txt|in)$/i.test(spec) || !normalizeRepoPath(spec).safe) continue;
      const child = normalizeRepoPath(path.slice(0, path.lastIndexOf("/") + 1) + spec);
      if (child.safe && Object.prototype.hasOwnProperty.call(text, child.normalized))
        paths.add(child.normalized);
    }
  }
  return paths;
}
export function attachTechnologies(
  nodes: FileNode[],
  parsed: Map<string, ParsedFileResult>,
  text: Record<string, string>,
  diagnostics: DiagnosticItem[],
  unresolved: UnresolvedImportRecord[],
  local: Set<string>,
) {
  const index = packageIndex(nodes),
    manifests = dependencyPaths(nodes, text);
  const multi = multiIndex(nodes, text, diagnostics);
  const js = javascriptIndex(text, unresolved, local, diagnostics);
  let total = 0;
  for (const node of nodes) {
    const candidates = parsed.get(node.path)?.technologyCandidates;
    const manifest = manifests.has(node.path);
    const signals = parsed.get(node.path)?.javascriptSignals;
    const isJS =
      signals !== undefined ||
      js.evidence.has(node.path) ||
      /\.(vue|astro|svelte)$/i.test(node.path);
    const events = parsed.get(node.path)?.multiSignals;
    if (!manifest && !candidates?.length && !isJS && !events?.length && !multi.facts.has(node.path))
      continue;
    const scope = index.scopeFor(node.path);
    const seen = new Set<string>();
    const warned = new Set<string>();
    const warn = (message: string) => {
      if (warned.has(message)) return;
      warned.add(message);
      diagnostics.push({
        id: "technology:" + node.path + ":" + warned.size,
        stage: "parser",
        severity: "warning",
        filePath: node.path,
        message,
      });
    };
    const emit = (fact: TechnologyFinding) => {
      const key = [fact.id, fact.rule, fact.line, fact.column].join(":");
      if (seen.has(key)) return;
      if (total >= 200000 || seen.size >= 4096) {
        warn("Technology evidence limit reached.");
        return;
      }
      seen.add(key);
      total++;
      (node.technologies ??= []).push(fact);
    };
    multi.attach(node, events, emit);
    if (isJS) javascriptFacts(js, node, signals ?? [], text[node.path] ?? "", emit);
    if (manifest && text[node.path]) manifestFacts(node.name, text[node.path], scope, emit, warn);
    for (const { module, ...fact } of candidates ?? []) {
      if (index.shadows(node, scope, module)) {
        warn("A local Python module shadows a known external package. Check the file imports.");
        continue;
      }
      emit({ ...fact, scope });
    }
  }
}
