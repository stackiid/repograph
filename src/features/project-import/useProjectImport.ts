import { githubLimit } from "@/core/archive/ranges";
import { useConfirmation } from "@/shared/ui/overlays/Confirmation";
import { reviewZip } from "./reviewZip";
import { downloadPublic } from "./downloadPublic";
import { failureStage } from "@/core/diagnostics/issues";
import type { OperationStage } from "@/core/diagnostics/operationError";
import { useCallback, useEffect, useRef, useState } from "react";
import { analyzeInBrowser } from "@/workers/analyzeInBrowser";
import { parseGitHubRepoInput, type GitHubFetchFailureInfo } from "@/core/archive/githubFetcher";
import type { AnalysisOptions, AnalysisProgressEvent, ProjectGraph } from "@/core/contracts/types";
import { MAX_SNAPSHOT_BYTES } from "@/core/contracts/validateGraph";
import { buildDemoRepositoryZip } from "@/core/demo/sampleProjects";
import { checkCancellation, describeFailure } from "@/core/diagnostics/operationError";
import { fileInBrowser } from "@/workers/fileInBrowser";
import { triggerBrowserDownload } from "@/core/export/exporters";

type Progress = (event: AnalysisProgressEvent) => void;
type ImportJob = (progress: Progress, signal: AbortSignal) => Promise<ProjectGraph | undefined>;

export function useProjectImport(
  options: AnalysisOptions,
  localOnly: boolean,
  activate: (graph: ProjectGraph) => void,
) {
  const [lastFailure, setFailure] = useState<OperationStage>();
  const [progress, setProgress] = useState<AnalysisProgressEvent | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [githubFailure, setGithubFailure] = useState<GitHubFetchFailureInfo | null>(null);
  const controller = useRef<AbortController | null>(null);
  const remote = useRef<AbortSignal | null>(null);
  const cancel = useCallback(() => controller.current?.abort(), []);
  useEffect(() => cancel, [cancel]);
  useEffect(() => {
    if (localOnly) {
      if (remote.current === controller.current?.signal) cancel();
      setGithubFailure(null);
    }
  }, [localOnly, cancel]);

  async function run(message: string, job: ImportJob, fallback: OperationStage = "archive") {
    cancel();
    const current = new AbortController();
    controller.current = current;
    const update: Progress = (event) => {
      if (controller.current === current && !current.signal.aborted) setProgress(event);
    };
    setFailure(undefined);
    setErrorMessage(null);
    setGithubFailure(null);
    update({ stage: "reading-archive", message });
    try {
      const graph = await job(update, current.signal);
      checkCancellation(current.signal);
      if (graph && controller.current === current) activate(graph);
    } catch (err) {
      if (controller.current === current && !current.signal.aborted)
        setFailure(failureStage(err, fallback));
      if (controller.current === current)
        setErrorMessage(
          current.signal.aborted
            ? "Import cancelled. Choose a project to try again."
            : describeFailure(err),
        );
    } finally {
      if (controller.current === current) {
        remote.current = null;
        controller.current = null;
        setProgress(null);
      }
    }
  }
  const ask = useConfirmation();
  const handleUploadZipFile = (file: File) =>
    run("Reading local ZIP...", async (update, signal) => {
      if (!(await reviewZip(file, options, signal, ask))) return;
      return analyzeInBrowser(
        file,
        {
          name: file.name.replace(/\.zip$/i, "") || "uploaded-project",
          sourceKind: "zip-upload",
          sourceOriginLabel: `Local ZIP (${file.name})`,
        },
        options,
        update,
        signal,
      );
    });

  const handleImportSnapshotFile = (file: File) =>
    run(
      "Validating snapshot...",
      async (update, signal) => {
        if (file.size > MAX_SNAPSHOT_BYTES) throw new Error("Snapshot exceeds the 64 MiB limit.");
        const graph = await fileInBrowser({ kind: "open", file }, signal, () =>
          update({
            stage: "reading-archive",
            message: "Worker unavailable. Validating snapshot locally...",
          }),
        );
        if (graph instanceof Blob) throw new Error("Unexpected snapshot response.");
        return graph;
      },
      "snapshot",
    );

  const handleImportGitHubUrl =
    import.meta.env.MODE === "private"
      ? async () => {}
      : (url: string) =>
          run("Reading public GitHub repository...", async (update, signal) => {
            if (localOnly)
              throw new Error("Local-only mode is enabled. Upload a ZIP or change this setting.");

            const parsed = parseGitHubRepoInput(url);
            if (!parsed)
              throw new Error("Enter a public GitHub repository URL or owner/repository.");
            if (navigator.onLine === false)
              throw new Error("Offline. Reconnect to GitHub or use a local ZIP.");
            remote.current = signal;
            const result = await downloadPublic(
              parsed,
              Math.min(githubLimit, options.maxArchiveBytes),
              update,
              signal,
            );
            if (remote.current === signal) remote.current = null;
            checkCancellation(signal);
            if (!result.ok) {
              setFailure("archive");
              setGithubFailure(result.failure);
              return;
            }
            const name = `${parsed.owner}/${parsed.repo}`;
            return analyzeInBrowser(
              result.zipBytes,
              {
                name,
                sourceKind: "github-archive",
                sourceOriginLabel: `GitHub Public (${name}@${result.resolvedRef})`,
              },
              options,
              update,
              signal,
            );
          });
  const handleLoadDemo = (id: string) =>
    run("Preparing sample repository...", async (update, signal) => {
      const { spec, zipBlob } = await buildDemoRepositoryZip(id);
      return analyzeInBrowser(
        zipBlob,
        {
          name: spec.name,
          sourceKind: "demo-fixture",
          isDemo: true,
          sourceOriginLabel: `Built-in Sample Fixture (${spec.name})`,
        },
        options,
        update,
        signal,
      );
    });

  async function handleDownloadDemoZip(id: string) {
    try {
      const { spec, zipBlob } = await buildDemoRepositoryZip(id);
      triggerBrowserDownload(`${spec.name}-sample.zip`, zipBlob, "application/zip");
    } catch (err) {
      setErrorMessage(describeFailure(err));
    }
  }
  return {
    lastFailure,
    progress,
    isAnalyzing: !!progress,
    errorMessage,
    githubFailure,
    setErrorMessage,
    setGithubFailure,
    cancel,
    handleUploadZipFile,
    handleImportSnapshotFile,
    handleImportGitHubUrl,
    handleLoadDemo,
    handleDownloadDemoZip,
  };
}
