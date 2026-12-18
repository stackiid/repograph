import {
  type AnalysisOptions,
  type DiagnosticItem,
  type FileNode,
  type SecretFinding,
} from "../contracts/types";
import {
  classifyInitialCategory,
  classifyLanguage,
  getBaseName,
  getExtension,
  getParentDirectory,
} from "../archive/pathUtils";
import { yieldToBrowser } from "../archive/zipReader";
import { adapterFor, parseWithRecovery, type ParsedFileResult } from "../parsers/adapterRegistry";
import { scanFileForSecretPatterns } from "../security/secretScanner";

import type { AnalyzeVirtualProjectInput } from "./analysisInput";
export async function parseInventory(
  input: AnalyzeVirtualProjectInput,
  options: AnalysisOptions,
  diagnostics: DiagnosticItem[],
) {
  const languageBreakdown: Record<string, number> = {};
  const secretFindings: SecretFinding[] = [];
  // Stage 1: Parse files with registered language adapters
  const parseStart = performance.now();
  const parsedByFile = new Map<string, ParsedFileResult>();
  const preliminaryNodes: FileNode[] = [];
  let analyzedFiles = 0;
  let metadataOnlyFiles = 0;
  let parseErrorCount = 0;

  const sortedFiles = [...input.files].sort((a, b) => a.path.localeCompare(b.path));

  for (let idx = 0; idx < sortedFiles.length; idx++) {
    if (input.signal?.aborted) {
      throw new DOMException("Analysis cancelled by user.", "AbortError");
    }

    const file = sortedFiles[idx];
    const language = classifyLanguage(file.path);
    languageBreakdown[language] = (languageBreakdown[language] ?? 0) + 1;

    const initialCategory = classifyInitialCategory(file.path, language);
    const lineCount =
      file.content !== null ? file.content.split(/\r\n|[\n\r\u2028\u2029]/).length : 0;

    if (file.content !== null && options.scanSecretPatterns) {
      const secrets = scanFileForSecretPatterns(file.path, file.content);
      secretFindings.push(...secrets);
    }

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

    if (idx % 60 === 0) {
      input.onProgress?.({
        stage: "parsing-source",
        message: `Parsing AST & symbols (${idx + 1} / ${sortedFiles.length})...`,
        completed: idx + 1,
        total: sortedFiles.length,
      });
      await yieldToBrowser();
    }
  }

  const parsingMs = Number((performance.now() - parseStart).toFixed(1));

  return {
    parsedByFile,
    preliminaryNodes,
    analyzedFiles,
    metadataOnlyFiles,
    parseErrorCount,
    parsingMs,
    secretFindings,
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
