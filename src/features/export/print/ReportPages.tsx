import { BrandMark } from "@/shared/brand/BrandMark";
import { paginate } from "@/core/export/report/paginate";
import { ReportSection } from "./ReportSection";
import { useMemo } from "react";
import type { ProjectGraph } from "@/core/contracts/types";
import { printModel } from "@/core/export/report/printModel";
import { clip } from "@/core/export/limits";
import "./print.css";
interface Props {
  graph: ProjectGraph;
  image: string;
  title: string;
  scope: string;
  dark: boolean;
  notes?: string;
  created?: string;
}
export function ReportPages({ graph, image, title, scope, dark, notes, created }: Props) {
  const report = useMemo(() => printModel(graph), [graph]);
  const s = report.overview;
  const sheets = paginate(report.pages);
  const footer = (i: number) => (
    <footer>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
        <BrandMark size={16} />
        RepoGraph · Static architecture review
      </span>
      <span>
        {i} / {sheets.length + 1}
      </span>
    </footer>
  );
  return (
    <article className="rg-report" aria-label="Printable architecture report">
      <section className="rg-sheet">
        <div className="rg-kicker">Architecture review {graph.isDemo ? " · Demo project" : ""}</div>
        <h2>{clip(title.trim() || graph.name, 80)}</h2>
        <p>
          {title.trim() ? clip(graph.name, 70) + " · " : ""}Analyzed{" "}
          <time dateTime={graph.analyzedAt}>
            {new Date(graph.analyzedAt).toISOString().slice(0, 16).replace("T", " ")} UTC
          </time>
          {created && (
            <>
              {" "}
              · Created <time dateTime={created}>{created.slice(0, 19).replace("T", " ")} UTC</time>
            </>
          )}
        </p>
        {notes?.trim() && <p className="rg-notes">{notes}</p>}
        <div className="rg-counts">
          {[
            [graph.nodes.length, "Files"],
            [s.resolvedEdgeCount, "Links"],
            [s.cycleCount, "Cycles"],
            [report.entries, "Entries"],
          ].map(([value, label]) => (
            <div key={label}>
              <b>{value}</b>
              {label}
            </div>
          ))}
        </div>
        <figure>
          <img
            src={image}
            alt={"Dependency graph. " + scope}
            style={{ backgroundColor: dark ? "#231e1d" : "#fff8ed" }}
          />
          <figcaption>{scope} · Totals and following pages cover the entire project.</figcaption>
        </figure>
        <h3>Analysis scope</h3>
        <p>{report.languages}</p>
        <p>
          {s.analyzedFiles} analyzed · {s.metadataOnlyFiles} metadata only · {s.parseErrorCount}{" "}
          parse errors · {s.excludedEntries} excluded · {s.orphanCandidateCount} orphan candidates ·{" "}
          {s.secretCandidateCount} secret pattern matches
        </p>
        <p>
          Static analysis can miss runtime loading and indirect calls. Findings and test links are
          review candidates. No code was executed. Long paths and labels may be shortened.
        </p>
        {footer(1)}
      </section>
      {sheets.map((sections, i) => (
        <section className="rg-sheet" key={i}>
          <div className="rg-kicker">
            {clip(graph.name, 52)} · {new Date(graph.analyzedAt).toISOString().slice(0, 10)}
          </div>
          {sections.map((section) => (
            <ReportSection key={section.heading} section={section} />
          ))}
          {footer(i + 2)}
        </section>
      ))}
    </article>
  );
}
