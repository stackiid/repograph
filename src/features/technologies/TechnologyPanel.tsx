import { useMemo, useState } from "react";
import { Button } from "@/shared/ui/controls/Button";
import { Input } from "@/shared/ui/controls/Input";
import { inventory, type TechnologyGroup } from "@/core/technologies/inventory";
import { rulesForTech } from "@/core/contracts/technologies";
import type { InsightProps } from "../insights/common";
import { TechnologyIcon } from "./Icon";
import { describeRule } from "./labels";

type PanelProps = { nav: InsightProps; showFiles: (term: string) => void };
function Evidence({ group, nav, showFiles }: { group: TechnologyGroup } & PanelProps) {
  const [limit, set] = useState(8);
  return (
    <div className="tech-scope">
      <div>
        <strong>{group.scope || "Repository root"}</strong>
        <small>{[...group.versions].join(" · ")}</small>
      </div>
      <Button
        onClick={() =>
          showFiles(
            "tech:" +
              group.profile.id +
              (group.scope.length > 185 || group.scope.includes('"')
                ? ""
                : ' scope:"' + (group.scope || ".") + '"'),
          )
        }
      >
        Show files on map
      </Button>
      {group.evidence.slice(0, limit).map(({ node, fact }, i) => (
        <div key={i} className="tech-proof">
          <Button variant="quiet" onClick={() => nav.select(node.id)}>
            {node.id}
          </Button>
          <span>
            {describeRule(fact.rule)}
            {fact.alias ? " · " + fact.alias : ""}
            {fact.side ? " · " + fact.side : ""}
          </span>
          <Button
            disabled={nav.graph.sourceContents[node.id] === undefined}
            onClick={() => nav.source(node.id, fact.line)}
          >
            L{fact.line}:{fact.column}
          </Button>
        </div>
      ))}
      {group.evidence.length > limit && (
        <Button onClick={() => set(limit + 32)}>More locations</Button>
      )}
    </div>
  );
}
const filters = [
  "All",
  "JS and TS",
  "Python",
  "Other languages",
  "Frameworks",
  "Libraries",
  "API use",
  "Imported",
  "Inferred",
  "Declared only",
  "Lockfile only",
] as const;
export function TechnologyPanel({ nav, showFiles }: PanelProps) {
  const [q, search] = useState(""),
    [tab, choose] = useState<(typeof filters)[number]>("All"),
    [open, reveal] = useState("");
  const entries = useMemo(() => {
    const map = new Map<string, TechnologyGroup[]>();
    for (const g of inventory(nav.graph.nodes)) {
      const own = map.get(g.profile.id) ?? [];
      own.push(g);
      map.set(g.profile.id, own);
    }
    return [...map.values()].map((groups) => {
      const p = groups[0].profile;
      const levels = new Set(groups.flatMap((g) => [...g.levels]));
      const status = levels.has("usage")
        ? "API use"
        : levels.has("imported")
          ? "Imported"
          : levels.has("declared")
            ? "Declared only"
            : levels.has("inferred")
              ? "Inferred"
              : "Lockfile only";
      const keys = [
        p.ecosystem,
        ...(p.ecosystem === "JavaScript" ? ["TypeScript"] : []),
        ...new Set(groups.flatMap((g) => g.evidence.map((e) => e.node.language))),
        p.name,
        ...groups.flatMap((g) => g.evidence.map((e) => e.fact.alias ?? "")),
        p.id,
        ...p.modules,
        ...p.distributions,
        ...groups.map((g) => g.scope),
      ]
        .join(" ")
        .toLowerCase();
      return { p, groups, keys, status, count: groups.reduce((n, g) => n + g.files.size, 0) };
    });
  }, [nav.graph]);
  if (!nav.graph.technologyVersion)
    return <p>This map predates technology detection. Use Update ZIP to analyze it again.</p>;
  if (!entries.length && nav.graph.technologyVersion < 3)
    return <p>No results on this earlier map. Use Update ZIP to scan all 120 technologies.</p>;
  if (!entries.length)
    return (
      <p>
        No supported technology evidence in the analyzed files. Check Diagnostics for skipped
        sources.
      </p>
    );
  const rows = entries.filter(
    (e) =>
      e.keys.includes(q.trim().toLowerCase()) &&
      (tab === "All" ||
        tab ===
          (e.p.order ? "Other languages" : e.p.ecosystem === "Python" ? "Python" : "JS and TS") ||
        (e.p.kind === "framework" ? "Frameworks" : "Libraries") === tab ||
        tab === e.status),
  );
  return (
    <div className="tech-panel">
      {nav.graph.technologyVersion === 1 && (
        <p>This saved map covers Python. Use Update ZIP to scan all 120 technologies.</p>
      )}
      {nav.graph.technologyVersion === 2 && (
        <p>
          This earlier map covers Python and JS/TS. Use Update ZIP to scan the 12 additional
          languages.
        </p>
      )}
      {!Object.keys(nav.graph.sourceContents).length && (
        <p>Evidence is stored with this map. Import the original ZIP to open source lines.</p>
      )}
      <div className="tech-search">
        <Input
          type="search"
          value={q}
          onChange={(e) => search(e.target.value)}
          aria-label="Find a technology"
          placeholder="Find a package, alias or project folder"
        />
        <span role="status">
          {rows.length} of {entries.length}
        </span>
      </div>
      <div className="tech-choices">
        {filters.map((f) => (
          <Button variant="quiet" key={f} aria-pressed={f === tab} onClick={() => choose(f)}>
            {f}
          </Button>
        ))}
      </div>
      {!rows.length && (
        <p>
          No matches.{" "}
          <Button
            onClick={() => {
              choose("All");
              search("");
            }}
          >
            Reset filters
          </Button>
        </p>
      )}
      <div className="tech-grid">
        {rows.map(({ p, groups, status, count }) => (
          <div key={p.id} className="tech-tile" data-expanded={open === p.id}>
            <Button
              className="tech-toggle"
              variant="row"
              aria-expanded={open === p.id}
              onClick={() => reveal(open === p.id ? "" : p.id)}
            >
              <TechnologyIcon id={p.id} />
              <span>
                <strong>{p.name}</strong>
                <small>
                  {p.ecosystem === "JavaScript" ? "JS/TS" : p.ecosystem} · {p.kind} · {count}{" "}
                  {count === 1 ? "file" : "files"}
                </small>
              </span>
              <small>{status}</small>
            </Button>
            {open === p.id && (
              <div className="tech-detail">
                <p>
                  {p.hint}.{" "}
                  {groups.some((g) =>
                    g.evidence.some((e) => rulesForTech[e.fact.rule] === "locked"),
                  )
                    ? "Lock entries alone do not establish direct use."
                    : ""}
                </p>
                {groups.map((group) => (
                  <Evidence key={group.scope} group={group} nav={nav} showFiles={showFiles} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
