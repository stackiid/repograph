import { languageName } from "@/core/languages/catalog";
import { LanguageIcon } from "@/shared/ui/LanguageIcon";
import { Button } from "@/shared/ui/controls/Button";
import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { cohesion } from "@/core/architecture/coupling";
import { functionSizes } from "@/core/architecture/complexity";
import type { FileNode } from "@/core/contracts/types";
import type { Navigation } from "./navigation";
import { PagedList } from "./PagedList";
import { EdgeLink } from "./EdgeLink";
export function MetricDetail({ nav, node }: { nav: Navigation; node: FileNode }) {
  const { data: d, inspect, source } = nav;
  const { id, metrics: m, branches: b } = node;
  const folder = d.links.folders.get(node.directory)!;
  const ratio = cohesion(folder),
    path = d.depth.path(id),
    sizes = functionSizes(node);
  const adjacent = d.graph.edges.filter(
    (e) => e.source !== e.target && (e.source === id || e.target === id),
  );
  const available = Object.prototype.hasOwnProperty.call(d.graph.sourceContents, id);
  const folderEdge = (key: string) => (
    <EdgeLink key={key} edge={d.edges.get(key)!} inspect={inspect} />
  );
  return (
    <section>
      <h3>{id}</h3>
      <p>
        <LanguageIcon id={node.language} /> {languageName(node.language)} ·{" "}
        {node.sizeBytes.toLocaleString()} bytes ·{" "}
        {node.analysisStatus === "analyzed" ? node.lineCount + " lines" : node.analysisStatus}
      </p>
      {available ? (
        <Button className="ar-link" onClick={() => source(id, 1)}>
          Open source →
        </Button>
      ) : (
        <p className="ar-note">Source unavailable</p>
      )}
      <h4>Dependency depth · {m.depthFromEntry ?? "unreachable"}</h4>
      <p className="ar-path">{path.length ? path.join(" → ") : "No path from an active entry."}</p>
      <p className="ar-note">
        Minimum resolved hops from any entry, following importer to dependency. Entries have depth
        0. Missing targets and external imports add no hops.
      </p>
      <h4>
        Coupling · {m.fanIn} in / {m.fanOut} out
      </h4>
      <p>
        Instability {m.instability} · degree centrality {m.centralityScore}
      </p>
      <p className="ar-note">
        Count distinct neighbors per direction, excluding self-loops. Instability = out / (in +
        out). Centrality = (in + out) / (2 × (files − 1)). Zero denominator gives 0. These describe
        connections, not business importance.
      </p>
      <PagedList
        items={adjacent}
        render={(e) => <EdgeLink key={e.id} edge={e} inspect={inspect} />}
        empty="No other connected files."
        size={5}
      />
      <h4>
        Folder cohesion · {node.directory} · {ratio === null ? "unavailable" : ratio.toFixed(3)}
      </h4>
      <p>
        {folder.internal.length} internal / ({folder.internal.length} internal +{" "}
        {folder.crossing.length} crossing)
      </p>
      <p className="ar-note">
        Share of distinct non-self dependencies touching this exact directory that stay inside it.
        Subfolders count separately. This is structural cohesion only.
      </p>
      <Disclosure>
        <summary>Folder contributors</summary>
        <h4>Internal edges</h4>
        <PagedList items={folder.internal} render={folderEdge} size={8} />
        <h4>Crossing edges</h4>
        <PagedList items={folder.crossing} render={folderEdge} size={8} />
      </Disclosure>
      <h4>Syntax indicators</h4>
      <p>
        {b
          ? b.decisions + " decisions · maximum control nesting " + b.nesting
          : "Branch and nesting measurements unavailable."}
      </p>
      <p className="ar-note">
        Clean JS/TS syntax only. Count each if, loop, catch, ternary, non-default case and logical
        expression. Nesting counts enclosing controls including switches and the current control,
        resetting inside functions. Declaration sizes include both endpoint lines.
      </p>
      {b && b.lines.length > 0 && (
        <Disclosure>
          <summary>Decision locations</summary>
          <div className="ar-tools">
            <PagedList
              items={b.lines}
              render={(l, i) => (
                <Button
                  className="ar-button"
                  key={i}
                  disabled={!available}
                  onClick={() => source(id, l)}
                >
                  L{l}
                </Button>
              )}
            />
          </div>
        </Disclosure>
      )}
      <h4>Indexed function sizes</h4>
      <PagedList
        items={sizes}
        size={6}
        empty="No indexed function spans available."
        render={(s, i) => (
          <Button
            key={i}
            disabled={!available}
            className="ar-row"
            onClick={() => source(id, s.line)}
          >
            <span>
              {s.name} · L{s.line}
            </span>
            <b>{s.length} lines</b>
          </Button>
        )}
      />
    </section>
  );
}
