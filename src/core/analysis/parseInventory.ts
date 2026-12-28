import { sectionLanguage } from "../languages/scriptSections";
import { countSourceLines } from "../source/lines";
import { type DiagnosticItem, type FileNode } from "../contracts/types";
import {
  classifyInitialCategory,
  classifyLanguage,
  getBaseName,
  getExtension,
  getParentDirectory,
} from "../archive/pathUtils";
import { yieldToBrowser } from "../archive/zipReader";
import { adapterFor, parseWithRecovery, type ParsedFileResult } from "../parsers/adapterRegistry";

import type { AnalyzeVirtualProjectInput } from "./analysisInput";
export async function parseInventory(
  input: AnalyzeVirtualProjectInput,
  diagnostics: DiagnosticItem[],
) {
  const languageBreakdown: Record<string, number> = {};

  // Stage 1: Parse files with registered language adapters
  const parseStart = performance.now();
  const parsedByFile = new Map<string, ParsedFileResult>();
  const preliminaryNodes: FileNode[] = [];
  let analyzedFiles = 0;
  let metadataOnlyFiles = 0;
  let parseErrorCount = 0;

  const sortedFiles = [...input.files].sort((a, b) => a.path.localeCompare(b.path));

  let lastYield = parseStart;
  for (let idx = 0; idx < sortedFiles.length; idx++) {
    // Keep cancellation and progress alive even through metadata-only folders.
    if (idx > 0 && (idx % 60 === 0 || performance.now() - lastYield >= 20)) {
      input.onProgress?.({
        stage: "parsing-source",
        message: "Parsing files and symbols (" + idx + " / " + sortedFiles.length + ")...",
        completed: idx,
        total: sortedFiles.length,
      });
      await yieldToBrowser();
      lastYield = performance.now();
    }
    if (input.signal?.aborted) {
      throw new DOMException("Analysis cancelled by user.", "AbortError");
    }

    const file = sortedFiles[idx];
    const language =
      sectionLanguage(file.path, file.content) ?? classifyLanguage(file.path, file.content);
    languageBreakdown[language] = (languageBreakdown[language] ?? 0) + 1;

    const initialCategory = classifyInitialCategory(file.path, language);
    const lineCount = file.content !== null ? countSourceLines(file.content) : 0;

    const adapter = adapterFor(language);

    const base = {
      id: file.path,
      path: file.path,
      name: getBaseName(file.path),
      extension: getExtension(file.path),
      directory: getParentDirectory(file.path),
      language,
      sizeBytes: file.sizeBytes,
      lineCount,
      metrics: createEmptyMetrics(),
    };
    if (file.content === null || !adapter) {
      metadataOnlyFiles++;
      preliminaryNodes.push({
        ...base,
        category: initialCategory,
        analysisStatus: file.content === null ? "skipped-limit" : "metadata-only",
        symbols: [],
        routesDetected: [],
      });
      continue;
    }

    const parsed = input.parserSession
      ? input.parserSession.parse(adapter, file.path, file.content, language)
      : parseWithRecovery(adapter, file.path, file.content, language);
    parsedByFile.set(file.path, parsed);
    diagnostics.push(...parsed.diagnostics);

    if (parsed.hadFatalSyntaxError) {
      parseErrorCount += 1;
    } else {
      analyzedFiles += 1;
    }

    preliminaryNodes.push({
      ...base,
      category:
        initialCategory === "entry" || initialCategory === "test"
          ? initialCategory
          : (parsed.refinedCategory ?? initialCategory),
      analysisStatus: parsed.hadFatalSyntaxError ? "parse-error" : "analyzed",
      symbols: parsed.symbols,
      frameworks: parsed.frameworks,
      branches: parsed.branches,
      routesDetected: parsed.routesDetected,
    });
  }

  if (sortedFiles.length) {
    input.onProgress?.({
      stage: "parsing-source",
      message: "Parsed files and symbols",
      completed: sortedFiles.length,
      total: sortedFiles.length,
    });
    if (input.signal?.aborted) throw new DOMException("Analysis cancelled by user.", "AbortError");
  }
  const parsingMs = Number((performance.now() - parseStart).toFixed(1));

  return {
    parsedByFile,
    preliminaryNodes,
    analyzedFiles,
    metadataOnlyFiles,
    parseErrorCount,
    parsingMs,
    languageBreakdown,
  };
}
function createEmptyMetrics() {
  return {
    fanIn: 0,
    fanOut: 0,
    instability: 0,
    depthFromEntry: null,
    centralityScore: 0,
    isEntryCandidate: false,
    isOrphanCandidate: false,
    inCycle: false,
    relatedTestIds: [],
  };
}
