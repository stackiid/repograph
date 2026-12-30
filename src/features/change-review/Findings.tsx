import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { useState } from "react";
import {
  sections,
  levels,
  strengths,
  unique,
  type Finding,
  type Pair,
  type Review,
} from "@/core/review/model";
import {
  ambiguous,
  binding,
  localId,
  evidenceKey,
  decisionStatus,
  verdicts,
  type Decision,
} from "@/core/review/reports";
import { Button } from "@/shared/ui/controls/Button";
import { Input } from "@/shared/ui/controls/Input";
import { TextArea } from "@/shared/ui/controls/TextArea";
import { Menu, Tick } from "./Controls";
import { SourcePeek } from "./SourcePeek";
import { ReportTools } from "./Handoff";

function FindingCard({
  item: r,
  pair,
  result,
  decision,
  save,
}: {
  item: Finding;
  pair: Pair;
  result: Review;
  decision?: Decision;
  save: (d: Decision) => void;
}) {
  const [reason, edit] = useState(decision?.reason ?? "");
  const state = decisionStatus(r, result, decision);
  const side = r.revision === "base" ? "base" : "candidate";
  const hits =
    r.kind === "coverage" && result.measured?.find((x) => x.file === r.file && x.side === side);
  return (
    <article className="cr-card" data-severity={r.severity}>
      <div className="cr-caption">
        {r.revision} · {r.kind} · {r.confidence} · {r.severity}
      </div>
      <strong>{r.title}</strong>
      {r.file && <code>{r.file}</code>}
      <p>{r.detail}</p>
      {r.trail && r.trail.length > 0 && (
        <ol aria-label="Supporting path">
          {r.trail.map((h, i) => (
            <li key={i}>
              <code>
                {h.file} · L{h.line}
                {h.column ? " C" + h.column : ""} to {h.to}
              </code>
              <small>
                {h.kind} · {h.confidence}
              </small>
              {i > 0 && <SourcePeek graph={pair[side]} file={h.file} line={h.line} />}
            </li>
          ))}
        </ol>
      )}
      {hits && (
        <Disclosure>
          <summary>Reported lines</summary>
          <p>
            {hits.lines
              .slice(0, 250)
              .map(([n, c]) => "L" + n + " · " + c + " hits")
              .join(", ")}
            {hits.lines.length > 250 ? " (first 250)" : ""}
          </p>
        </Disclosure>
      )}
      <div className="ins-actions">
        {r.revision === "both" && (
          <SourcePeek
            graph={pair.base}
            file={r.file}
            line={r.oldLine ?? r.line}
            label="Base source"
          />
        )}
        <SourcePeek
          graph={pair[side]}
          file={r.file}
          line={r.line}
          label={r.revision === "both" ? "Candidate source" : "Source"}
        />
      </div>
      <Disclosure>
        <summary>Decision · {state}</summary>
        {state === "Stale" && (
          <p>Evidence changed. Check the current revision before deciding again.</p>
        )}
        {ambiguous(result, r) && (
          <p>Multiple findings share this identity. Narrow the review to decide safely.</p>
        )}
        <label>
          Private reason
          <TextArea
            rows={2}
            maxLength={1200}
            value={reason}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        <div className="ins-actions">
          {verdicts.map((v) => (
            <Button
              key={v}
              aria-pressed={state === v}
              disabled={ambiguous(result, r) || (v === "Accepted with reason" && !reason.trim())}
              onClick={() =>
                save({
                  state: v,
                  reason: reason.trim(),
                  binding: binding(result) + "|" + evidenceKey(r),
                })
              }
            >
              {v}
            </Button>
          ))}
        </div>
        <small>Acceptance requires a reason. Private reasons stay in this open review.</small>
      </Disclosure>
    </article>
  );
}
type Props = {
  result: Review;
  pair: Pair;
  decisions: Map<string, Decision>;
  update: (v: Map<string, Decision>) => void;
};
export function Findings({ result, pair, decisions, update }: Props) {
  const [tab, choose] = useState<string>(
    result.rows.some((r) => r.section === "Changes") ? "Changes" : "Impact",
  );
  const [status, setStatus] = useState("All");
  const [query, type] = useState(""),
    [side, revision] = useState("All"),
    [level, priority] = useState("All"),
    [certainty, confidence] = useState("All"),
    [kind, relationship] = useState("All"),
    [patch, limit] = useState(false),
    [max, more] = useState(25),
    [positions, positionsOn] = useState(false);
  const rows = result.rows,
    paths = new Set(result.patchPaths);
  const current = new Map(rows.map((r) => [localId(r), r]));
  const stale = [...decisions].filter(
    ([k, d]) => !current.has(k) || decisionStatus(current.get(k)!, result, d) === "Stale",
  );
  const filtered = rows.filter(
    (r) =>
      (status === "All" || decisionStatus(r, result, decisions.get(localId(r))) === status) &&
      (side === "All" || r.revision === side) &&
      (certainty === "All" || r.confidence === certainty) &&
      (level === "All" || r.severity === level) &&
      (kind === "All" || r.kind === kind) &&
      (!patch ||
        paths.has(r.file) ||
        paths.has(r.root ?? "") ||
        r.trail?.some((t) => paths.has(t.file))) &&
      (r.file + " " + (r.root ?? "") + " " + r.title)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const shown = filtered.filter((r) => r.section === tab && (positions || r.kind !== "position"));
  return (
    <>
      <div className="cr-total" role="status">
        {result.mode} · {rows.length} findings ·{" "}
        {rows.filter((x) => x.severity === "Priority").length} priority ·{" "}
        {decisions.size - stale.length} reviewed decisions · {stale.length} stale or out of scope ·{" "}
        {[...decisions.keys()].filter((k) => !current.has(k)).length} unmatched
      </div>
      <p>
        Static evidence only. Paths run from consumer to dependency. Alternate search checks the
        first 12 dependents up to 8 hops and 2,000 links each. No repository code ran.
      </p>
      {result.limits.map((l) => (
        <p key={l}>{l}</p>
      ))}
      <ReportTools pair={pair} result={result} decisions={decisions} />
      <div className="cr-tabs" role="group" aria-label="Review sections">
        {sections.map((s) => (
          <Button
            key={s}
            aria-pressed={tab === s}
            onClick={() => {
              choose(s);
              more(25);
            }}
          >
            {s} · {filtered.filter((r) => r.section === s).length}
          </Button>
        ))}
      </div>
      <div className="cr-query">
        <Input
          type="search"
          placeholder="Filter by folder, file or finding"
          aria-label="Review scope"
          value={query}
          onChange={(e) => type(e.target.value)}
        />
      </div>
      <Disclosure>
        <summary>
          Filter evidence · {shown.length} shown in {tab}
        </summary>
        <div className="cr-grid">
          <Menu
            label="Decision status"
            value={status}
            pick={setStatus}
            options={["All", "Open", "Stale", ...verdicts]}
          />
          <Menu
            label="Revision"
            options={["All", "base", "candidate", "both", "patch", "annotation"]}
            value={side}
            pick={revision}
          />
          <Menu
            label="Confidence"
            options={["All", ...strengths]}
            value={certainty}
            pick={confidence}
          />
          <Menu label="Severity" options={["All", ...levels]} value={level} pick={priority} />
          <Menu
            label="Relationship or finding"
            options={["All", ...unique(rows.map((r) => r.kind)).sort()]}
            value={kind}
            pick={relationship}
          />
        </div>
        {paths.size > 0 && (
          <Tick checked={patch} on={limit}>
            Only matching patch paths
          </Tick>
        )}
        <Button
          onClick={() => {
            setStatus("All");
            type("");
            revision("All");
            confidence("All");
            priority("All");
            relationship("All");
            limit(false);
          }}
        >
          Clear review filters
        </Button>
      </Disclosure>
      {tab === "Changes" && (
        <Tick checked={positions} on={positionsOn}>
          Show position-only evidence ({filtered.filter((r) => r.kind === "position").length})
        </Tick>
      )}
      {tab === "Tests" && (
        <p>
          Sorted by symbol use, direct import, transitive link and filename. A name alone is a weak
          lead. Coverage is unknown unless measured. Check assertions manually.
        </p>
      )}
      {tab === "Gaps" && (
        <p>
          Computed dispatch, reflection and unobserved bindings can hide other consumers. No
          findings never proves safety.
        </p>
      )}
      {shown.slice(0, max).map((r, i) => (
        <FindingCard
          key={localId(r) + i}
          pair={pair}
          item={r}
          result={result}
          decision={decisions.get(localId(r))}
          save={(d) => update(new Map(decisions).set(localId(r), d))}
        />
      ))}
      {!shown.length && <p>No visible findings here. Review your scope and check Gaps.</p>}
      {max < shown.length && <Button onClick={() => more(max + 25)}>Show 25 more</Button>}
    </>
  );
}
