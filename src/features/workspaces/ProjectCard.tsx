import { Button } from "@/shared/ui/controls/Button";
import { useMemo } from "react";
import { projectSummary } from "@/core/persistence/projectSummary";
import type { SavedWorkspaceRecord } from "@/core/contracts/types";
import { formatBytes } from "@/shared/ui/IconMeta";

export function ProjectCard({
  item,
  open,
  remove,
  children,
}: {
  item: SavedWorkspaceRecord;
  open: () => void;
  remove: () => void;
  children: React.ReactNode;
}) {
  const data = useMemo(() => projectSummary(item), [item]);
  return (
    <article aria-label={item.name} className="ws-project">
      <div className="ws-row">
        <h4>
          {item.name}
          {item.isDemo && <span> · Demo</span>}
        </h4>
        <Button variant="primary" className="ws-accent" onClick={open}>
          Open
        </Button>
        <Button onClick={remove} aria-label={"Delete saved workspace " + item.name}>
          Delete
        </Button>
      </div>
      <p>
        Analyzed <time dateTime={data.analyzed}>{new Date(data.analyzed).toLocaleString()}</time> ·
        Saved <time dateTime={item.savedAt}>{new Date(item.savedAt).toLocaleString()}</time>
      </p>
      <div className="ws-totals">
        <strong>
          {data.files} {data.files === 1 ? "file" : "files"}
        </strong>{" "}
        ·{" "}
        <strong>
          {data.links} {data.links === 1 ? "link" : "links"}
        </strong>{" "}
        · {formatBytes(item.estimatedBytes)} ·{" "}
        {Object.keys(item.graph.sourceContents).length ? "Includes source" : "Analysis only"}
      </div>
      {data.languages.length > 0 ? (
        <>
          <div aria-hidden="true" className="ws-strip">
            {data.languages.map(([lang, n], i) => (
              <span
                key={lang}
                style={{
                  flexGrow: n,
                  background:
                    "var(--" +
                    ["accent-primary", "accent-secondary", "status-warning", "text-secondary"][
                      i % 4
                    ] +
                    ")",
                }}
              />
            ))}
          </div>
          <ul aria-label="File types" className="ws-types">
            {data.languages.map(([name, n]) => (
              <li key={name}>
                {name} <b>{n}</b>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p>No files in this analysis.</p>
      )}
      <p>
        {data.cycles} {data.cycles === 1 ? "cycle group" : "cycle groups"} · {data.unresolved}{" "}
        unresolved local · {data.errors} {data.errors === 1 ? "parse error" : "parse errors"} ·{" "}
        {data.candidates} {data.candidates === 1 ? "secret candidate" : "secret candidates"}
      </p>
      {children}
    </article>
  );
}
