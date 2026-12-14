import {
  analyzeExtractedFiles,
  type AnalyzeVirtualProjectInput,
} from "../../core/analysis/analyzeProject";
export const project = (
  inputs: Record<string, string>,
  overrides: Partial<AnalyzeVirtualProjectInput> = {},
) =>
  analyzeExtractedFiles({
    name: "Static fixture",
    sourceKind: "zip-upload",
    isDemo: false,
    sourceOriginLabel: "Fixture",
    files: Object.entries(inputs).map(([path, content]) => ({
      path,
      content,
      sizeBytes: new TextEncoder().encode(content).length,
    })),
    ...overrides,
  });
