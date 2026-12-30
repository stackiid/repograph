import { analyzeExtractedFiles, analyzeZipProject } from "../core/analysis/analyzeProject";
import { folderData, type AnalysisRequest } from "./analysisProtocol";
export function runAnalysis(
  archive: AnalysisRequest["archive"],
  ...[meta, options, onProgress, signal, parserSession]: Parameters<
    typeof analyzeZipProject
  > extends [unknown, ...infer R]
    ? R
    : never
) {
  if (!folderData(archive))
    return analyzeZipProject(archive, meta, options, onProgress, signal, parserSession);
  const { files, totalDiscoveredEntries, diagnostics, excludedEntries } = archive.inventory;
  return analyzeExtractedFiles({
    ...meta,
    isDemo: false,
    options,
    files,
    totalDiscoveredEntries,
    initialDiagnostics: diagnostics,
    initialExcluded: excludedEntries,
    extractionMs: archive.readingMs,
    onProgress,
    signal,
    parserSession,
  });
}
