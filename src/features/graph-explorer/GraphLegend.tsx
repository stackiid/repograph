import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { CATEGORY_VISUAL_META, RELATIONSHIP_VISUAL_META } from "@/shared/ui/IconMeta";
import { evidenceStates } from "@/core/analysis/evidence";
export function GraphLegend() {
  return (
    <div aria-label="Graph visual legend" role="region">
      <h3>File categories</h3>
      <div className="explore-grid">
        {Object.values(CATEGORY_VISUAL_META).map((c) => (
          <div key={c.shortTag}>
            <FontAwesomeIcon icon={c.icon} style={{ color: c.accentColorVar }} />{" "}
            <b>{c.shortTag}</b> · {c.label}
          </div>
        ))}
      </div>
      <h3>Relationships</h3>
      <p>
        Arrows point from a file to the dependency it uses. The line pattern and code describe the
        primary enabled kind. Select a link to inspect all evidence.
      </p>
      {Object.entries(RELATIONSHIP_VISUAL_META).map(([kind, m]) => (
        <div key={kind}>
          <svg aria-hidden="true" width="48" height="10" className="inline">
            <line
              x1="0"
              y1="5"
              x2="42"
              y2="5"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray={m.strokeDasharray}
            />
          </svg>
          <b>
            {m.shortCode} · {m.label}
          </b>{" "}
          <code>edge:{kind}</code>
          <p>{m.description}</p>
        </div>
      ))}
      <h3>Evidence and confidence</h3>
      {Object.entries(evidenceStates).map(([k, v]) => (
        <p key={k}>
          <b>state:{k}</b> · {v}
        </p>
      ))}
      <p>
        ? marks inferred links. A confirmed link has at least one confirmed reference. Unresolved
        and unsupported references do not create local arrows. :N gives the first source line and
        (+N) counts additional references.
      </p>
      <h3>Reading the graph</h3>
      <p>
        In and Out count incoming dependents and outgoing dependencies. File totals use the original
        graph. IN marks a direct dependent of the selection, OUT a dependency and IN+OUT a mutual
        link.
      </p>
      <p>
        SEL and a strong border or thick line mark selection. PIN marks a pinned file. PATH and
        numbered # steps mark a shortest trace. Selection and path links may animate. Teal
        highlights selection and outgoing links, blue highlights incoming links and traces. Muted
        links and backgrounds are outside the highlight.
      </p>
      <p>
        CYCLE and amber denote a dependency cycle. A dashed card with ORPHAN? marks a possible
        orphan. GROUP cards show file counts in brackets, internal links as inside, and filtered
        boundary totals. xN counts original links per grouped arrow. Folder boxes show layout
        regions.
      </p>
      <p>
        The minimap shows card positions and viewport, with selected and cycle highlights. Compact
        detail omits secondary rows. Curved, straight, stepped, filled and outline styles are
        presentation choices. Loops and same-row return arrows bend around cards. Use Table View for
        individual records at any zoom.
      </p>
    </div>
  );
}
