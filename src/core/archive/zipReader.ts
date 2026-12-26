import { archiveFailure, inspectZip } from "./zipDirectory";
import { memberWindow } from "./memberWindow";
import type {
  AnalysisOptions,
  AnalysisProgressEvent,
  DiagnosticItem,
  ExcludedEntryRecord,
} from "../contracts/types";
import {
  detectCommonRootPrefix,
  getExtension,
  hasBinaryNullBytes,
  isBinaryExtension,
  matchesIgnoredDirectory,
} from "./pathUtils";

export interface ExtractedRawFile {
  path: string;
  sizeBytes: number;
  content: string | null; // null when metadata-only (e.g., skipped due to size limit)
  skippedContentReason?: "file-too-large" | "binary-file";
}

export interface ArchiveExtractionOutput {
  totalDiscoveredEntries: number;
  strippedRootFolder: string | null;
  files: ExtractedRawFile[];
  excludedEntries: ExcludedEntryRecord[];
  diagnostics: DiagnosticItem[];
}

export async function extractZipArchive(
  input: ArrayBuffer | Blob | Uint8Array,
  options: AnalysisOptions,
  onProgress?: (event: AnalysisProgressEvent) => void,
  signal?: AbortSignal,
): Promise<ArchiveExtractionOutput> {
  const byteLength = input instanceof Blob ? input.size : input.byteLength;
  if (byteLength > Math.min(options.maxArchiveBytes, 128 * 1024 * 1024))
    archiveFailure("Archive exceeds its compressed size limit.");

  if (signal?.aborted) {
    throw new DOMException("Analysis cancelled by user.", "AbortError");
  }

  onProgress?.({
    stage: "reading-archive",
    message: "Reading archive central directory locally...",
  });

  const rawArchiveBytes =
    input instanceof Uint8Array
      ? input
      : input instanceof Blob
        ? new Uint8Array(await input.arrayBuffer())
        : new Uint8Array(input);

  const members = inspectZip(rawArchiveBytes, options);
  const diagnostics: DiagnosticItem[] = [];
  const excludedEntries: ExcludedEntryRecord[] = [];
  const validRawEntries = members.filter((member) => !member.directory && !member.exclusion);
  for (const [index, member] of members.entries()) {
    if (!member.exclusion) continue;
    excludedEntries.push({ path: member.name, reason: "unsafe-path", detail: member.exclusion });
    diagnostics.push({
      id: `archive-skip-${index}`,
      severity: "warning",
      stage: "archive",
      message: member.exclusion,
      filePath: member.name,
    });
  }
  const totalDiscoveredEntries = members.filter((member) => !member.directory).length;
  const commonPrefix = detectCommonRootPrefix(validRawEntries.map((item) => item.path));
  const files: ExtractedRawFile[] = [];
  const read = memberWindow(rawArchiveBytes, validRawEntries, options, signal);
  const decoder = new TextDecoder("utf-8", { fatal: false });
  let processedIndex = 0;

  onProgress?.({
    stage: "filtering-files",
    message: "Filtering generated folders and reading source text...",
    completed: 0,
    total: validRawEntries.length,
  });

  for (const item of validRawEntries) {
    if (signal?.aborted) {
      throw new DOMException("Analysis cancelled by user.", "AbortError");
    }

    processedIndex += 1;
    const relativePath =
      commonPrefix && item.path.startsWith(commonPrefix)
        ? item.path.slice(commonPrefix.length)
        : item.path;

    if (!relativePath) continue;

    const matchedIgnore = matchesIgnoredDirectory(item.path, options.ignoredDirectories);
    if (matchedIgnore) {
      excludedEntries.push({
        path: relativePath,
        reason: "ignored-directory",
        detail: `Excluded by rule '${matchedIgnore}'`,
      });
      continue;
    }

    if (files.length >= options.maxFileCount) {
      excludedEntries.push({
        path: relativePath,
        reason: "file-limit-reached",
        detail: `Exceeded configured max file count (${options.maxFileCount})`,
      });
      continue;
    }

    const ext = getExtension(relativePath);
    if (isBinaryExtension(ext)) {
      excludedEntries.push({
        path: relativePath,
        reason: "binary-file",
        detail: `Skipped binary asset (${ext})`,
      });
      continue;
    }

    if (item.size > Math.min(options.maxSingleFileBytes, 8 * 1024 * 1024)) {
      excludedEntries.push({
        path: relativePath,
        reason: "file-too-large",
        detail: `File size (${(item.size / 1024).toFixed(1)} KB) exceeds per-file limit (${(
          options.maxSingleFileBytes / 1024
        ).toFixed(0)} KB)`,
      });
      files.push({
        path: relativePath,
        sizeBytes: item.size,
        content: null,
        skippedContentReason: "file-too-large",
      });
      continue;
    }

    const bytes = await read(processedIndex - 1, options.maxFileCount - files.length);
    if (hasBinaryNullBytes(bytes)) {
      excludedEntries.push({
        path: relativePath,
        reason: "binary-file",
        detail: "Skipped binary file containing null bytes",
      });
      continue;
    }

    const text = decoder.decode(bytes);
    files.push({
      path: relativePath,
      sizeBytes: bytes.byteLength,
      content: text,
    });

    if (processedIndex % 75 === 0) {
      onProgress?.({
        stage: "filtering-files",
        message: `Extracted ${files.length} source files...`,
        completed: processedIndex,
        total: validRawEntries.length,
      });
      await yieldToBrowser();
    }
  }

  return {
    totalDiscoveredEntries,
    strippedRootFolder: commonPrefix ? commonPrefix.slice(0, -1) : null,
    files,
    excludedEntries,
    diagnostics,
  };
}

export function yieldToBrowser(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}
