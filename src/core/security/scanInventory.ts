import type { DiagnosticItem, SecretFinding } from "../contracts/types";
import type { ExtractedRawFile } from "../archive/zipReader";
import { checkCancellation } from "../diagnostics/operationError";
import { skipScan } from "./exclusions";
import { findingLimit, inspectFile, maskText } from "./secretScanner";
import { yieldToBrowser } from "../archive/zipReader";
export async function scanInventory(
  files: ExtractedRawFile[],
  exclusions: string[],
  diagnostics: DiagnosticItem[],
  signal?: AbortSignal,
  report = true,
) {
  const findings: SecretFinding[] = [],
    protectedFiles: ExtractedRawFile[] = [];
  let skipped = 0,
    limited = false,
    since = performance.now();
  for (const file of files) {
    checkCancellation(signal);
    if (file.content === null) {
      protectedFiles.push(file);
      continue;
    }
    const enabled = report && !skipScan(file.path, exclusions);
    if (report && !enabled) skipped++;
    function protect(text: string) {
      let partial = false;
      const masked = maskText(text, undefined, () => {
        partial = true;
      });
      return { masked, partial, limited: false, findings: [] };
    }
    const result = enabled
      ? inspectFile(file.path, file.content, findingLimit - findings.length)
      : protect(file.content);
    if (result.partial)
      diagnostics.push({
        id: "scanner-partial:" + file.path,
        filePath: file.path,
        stage: "security",
        severity: "warning",
        message:
          "Partial analysis. An unfinished protected block or dense pattern line was masked conservatively. Check the original offline.",
      });
    findings.push(...result.findings);
    limited ||= result.limited;
    protectedFiles.push({ ...file, content: result.masked });
    if (performance.now() - since > 10) {
      await yieldToBrowser();
      since = performance.now();
    }
  }
  if (skipped)
    diagnostics.push({
      id: "scanner-skip",
      stage: "security",
      severity: "info",
      message: skipped + " text files excluded from pattern scanning by local settings.",
    });
  if (limited)
    diagnostics.push({
      id: "scanner-limit",
      stage: "security",
      severity: "warning",
      message:
        "Only the first " +
        findingLimit +
        " pattern candidates are listed. Review the remaining source separately.",
    });
  return { files: protectedFiles, findings };
}
