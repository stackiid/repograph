import { inspectZip } from "@/core/archive/zipDirectory";
import { zipScope } from "@/core/archive/zipScope";
import type { AnalysisSettings } from "@/core/security/exclusions";
import type { useConfirmation } from "@/shared/ui/overlays/Confirmation";
const mib = (bytes: number) =>
  bytes < 1024
    ? bytes + " B"
    : bytes < 1048576
      ? Math.ceil(bytes / 1024) + " KiB"
      : (bytes / 1048576).toLocaleString("en-US", { maximumFractionDigits: 1 }) + " MiB";
export async function reviewZip(
  file: File,
  settings: AnalysisSettings,
  signal: AbortSignal,
  ask: ReturnType<typeof useConfirmation>,
) {
  // Scanner exclusions are local settings, separate from archive policy.
  const { scanExclusions: _localPaths, ...options } = settings;
  const scope = zipScope(await inspectZip(file, options, signal), options);
  signal.throwIfAborted();
  if (!scope.omitted && file.size <= 128 * 1024 ** 2) return true;
  return ask({
    title: scope.omitted ? "Review limited analysis" : "Review large ZIP",
    subject: file.name + " · " + mib(file.size),
    detail:
      `${mib(scope.total)} declared. Up to ${scope.sources} source files (${mib(scope.bytes)}), ${scope.metadata} metadata only and ${scope.ignored} ignored or binary entries. ` +
      (scope.omitted
        ? `About ${scope.omitted} files fall outside the current limits. Continue with the files that fit in archive order, or cancel and choose a smaller scope.`
        : "Only eligible files will be read. Analysis stays on this device."),
    action: scope.omitted ? "Analyze limited scope" : "Analyze ZIP",
  });
}
