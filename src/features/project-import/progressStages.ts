import type { AnalysisProgressEvent } from "@/core/contracts/types";
const stages: Record<AnalysisProgressEvent["stage"], string> = {
  "reading-archive": "Reading the archive",
  "filtering-files": "Extracting project files",
  "parsing-source": "Parsing source files",
  "resolving-imports": "Resolving connections",
  "computing-metrics": "Calculating metrics",
  ready: "Preparing graph layout",
};
export function describeStage({ message, stage }: AnalysisProgressEvent) {
  if (stage === "reading-archive") {
    if (/snapshot/i.test(message)) return { label: "Checking snapshot", unit: "files" };
    if (/sample/i.test(message)) return { label: "Preparing the demo", unit: "files" };
    if (/public repository|public GitHub|file tree/i.test(message))
      return {
        label: import.meta.env.MODE !== "private" ? "Reading from GitHub" : "Reading files",
        unit: "files",
      };
  }
  return { label: stages[stage], unit: stage === "filtering-files" ? "entries" : "files" };
}
