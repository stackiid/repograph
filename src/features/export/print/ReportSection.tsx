import type { Page } from "@/core/export/report/printModel";
export function ReportSection({ section }: { section: Page }) {
  return (
    <div className="rg-report-section">
      <h2>{section.heading}</h2>
      <p>{section.description}</p>
      {!section.rows.length && <p>No records for this section.</p>}
      {section.rows.map((r, j) => (
        <div key={j} className="rg-row">
          <h3>{r.heading}</h3>
          <p>{r.detail}</p>
        </div>
      ))}
    </div>
  );
}
