import { classify, sourceCeiling } from "./inventory";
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
  cache?: import("./memberCache").MemberCache,
): Promise<ArchiveExtractionOutput> {
  if (signal?.aborted) {
    throw new DOMException("Analysis cancelled by user.", "AbortError");
  }

  onProgress?.({
    stage: "reading-archive",
    message: "Reading archive central directory locally...",
  });

  const rawArchiveBytes =
    input instanceof ArrayBuffer
      ? new Uint8Array(input)
      : cache && input instanceof Blob && input.size <= 8 * 1024 ** 2
        ? new Uint8Array(await input.arrayBuffer())
        : input;
  const members = await inspectZip(rawArchiveBytes, options, signal);
  let remaining = sourceCeiling(options);
  const fileLimit = Math.min(10000, options.maxFileCount);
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
  const read = memberWindow(
    rawArchiveBytes,
    validRawEntries,
    options,
    signal,
    cache?.begin(rawArchiveBytes),
  );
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

    const kind = classify(item, options, files.length, remaining);
    const matchedIgnore = matchesIgnoredDirectory(item.path, options.ignoredDirectories);
    if (kind === "ignored-directory") {
      excludedEntries.push({
        path: relativePath,
        reason: "ignored-directory",
        detail: `Excluded by rule '${matchedIgnore}'`,
      });
      continue;
    }

    if (files.length >= fileLimit) {
      excludedEntries.push({
        path: relativePath,
        reason: "file-limit-reached",
        detail: `Exceeded configured max file count (${options.maxFileCount})`,
      });
      continue;
    }

    const ext = getExtension(relativePath);
    if (kind === "binary-file") {
      excludedEntries.push({
        path: relativePath,
        reason: "binary-file",
        detail: `Skipped binary asset (${ext})`,
      });
      continue;
    }

    if (kind === "file-too-large") {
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

    if (kind === "file-limit-reached") {
      excludedEntries.push({
        path: relativePath,
        reason: "file-limit-reached",
        detail: "Source byte budget reached. Use a smaller project scope.",
      });
      continue;
    }
    const bytes = await read(processedIndex - 1, fileLimit - files.length, remaining);
    remaining -= item.size;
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

  if (!files.length && excludedEntries.some((e) => e.reason === "file-limit-reached"))
    archiveFailure("ZIP exceeds the source byte limit.");
  const skipped = excludedEntries.filter((e) => e.reason === "file-limit-reached").length;
  if (skipped)
    diagnostics.push({
      id: "partial-zip",
      severity: "warning",
      stage: "archive",
      message: `Limited analysis. ${skipped} files outside the import budget were not examined.`,
    });
  onProgress?.({
    stage: "filtering-files",
    message: `Retained ${files.length} files. ${skipped} outside the import budget.`,
    completed: validRawEntries.length,
    total: validRawEntries.length,
  });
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
    // Yield to the event loop without accumulating nested timer delays.
    if (typeof MessageChannel === "undefined") {
      setTimeout(resolve, 0);
      return;
    }
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = () => {
      port1.close();
      port2.close();
      resolve();
    };
    port2.postMessage(0);
  });
}
