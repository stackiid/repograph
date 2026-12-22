import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileCode, faCircleInfo } from "@fortawesome/free-solid-svg-icons";
import type { ProjectGraph } from "@/core/contracts/types";
export function coverage(graph: ProjectGraph) {
  const available = Object.keys(graph.sourceContents).length;
  const partial = graph.nodes.filter(
    (n) => n.analysisStatus === "skipped-limit" || n.analysisStatus === "parse-error",
  ).length;
  const metadata = graph.nodes.filter((n) => n.analysisStatus === "metadata-only").length;
  return { summary: available ? "Includes source" : "Analysis only", available, partial, metadata };
}
export function AnalysisCoverage({ graph }: { graph: ProjectGraph }) {
  const { summary, available, partial, metadata } = coverage(graph);
  return (
    <div className="analysis-coverage">
      <strong>
        <FontAwesomeIcon icon={faFileCode} />
        {summary}
      </strong>
      <p>
        {available
          ? available + " of " + graph.nodes.length + " files include text."
          : "This map has no source text."}
      </p>
      {partial > 0 && (
        <p>
          <FontAwesomeIcon icon={faCircleInfo} /> Partial analysis. Check Health for {partial}{" "}
          failed or limited files.
        </p>
      )}
      {metadata > 0 && (
        <p>Metadata only for {metadata} files with unsupported languages or formats.</p>
      )}
      {graph.summary.excludedEntries > 0 && (
        <p>{graph.summary.excludedEntries} excluded entries. See Files for details.</p>
      )}
    </div>
  );
}
