import { profiles } from "@/core/languages/catalog";
import { LanguageIcon } from "@/shared/ui/LanguageIcon";
import { Button } from "@/shared/ui/controls/Button";
import type { GraphFilterState, ProjectGraph } from "@/core/contracts/types";
import "./language-mix.css";

type Props = {
  graph: ProjectGraph;
  filter?: GraphFilterState;
  update?: (updater: (current: GraphFilterState) => GraphFilterState) => void;
};
const langTerm = /(?:^|\s)(?:language|lang):(?:"[^"]*"|\S+)/i;
export function LanguageMix({ graph, filter, update }: Props) {
  const counts = graph.summary.languageBreakdown;
  const rows = profiles
    .map((p) => ({
      p,
      count:
        (counts[p.id] ?? 0) +
        (p.id === "typescript" ? (counts.tsx ?? 0) : p.id === "javascript" ? (counts.jsx ?? 0) : 0),
    }))
    .filter((r) => r.count)
    .sort((a, b) => b.count - a.count);
  if (!rows.length) return null;
  const total = rows.reduce((sum, r) => sum + r.count, 0);
  return (
    <section className="language-mix" aria-label="Programming languages">
      <div className="lang-heading">
        <strong>Languages</strong>
        <span>
          {rows.length} · {total.toLocaleString()} {total === 1 ? "file" : "files"}
        </span>
      </div>
      <div className="lang-rows">
        {rows.map(({ p, count }) => {
          const term = "lang:" + p.id;
          const active = filter?.searchQuery.match(langTerm)?.[0].trim() === term;
          const label = (
            <>
              <LanguageIcon id={p.id} />
              <span>{p.name}</span>
              <b>{count.toLocaleString()}</b>
            </>
          );
          return update ? (
            <Button
              variant="row"
              key={p.id}
              aria-pressed={active}
              onClick={() =>
                update((prev) => ({
                  ...prev,
                  searchQuery: [prev.searchQuery.replace(langTerm, "").trim(), active ? "" : term]
                    .filter(Boolean)
                    .join(" "),
                }))
              }
            >
              {label}
            </Button>
          ) : (
            <div key={p.id} className="lang-row">
              {label}
              <small>{((100 * count) / total).toFixed(1)}%</small>
              <span aria-hidden="true" className="lang-rule">
                <span style={{ width: (100 * count) / total + "%" }} />
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
