import { useMemo } from "react";
import { routeIndex, type RouteRecord } from "@/core/frameworks/routeIndex";
import { Location, Records, type InsightProps } from "./common";
export function RoutesPanel(nav: InsightProps) {
  const data = useMemo(() => routeIndex(nav.graph), [nav.graph]);
  const row = (r: RouteRecord) => (
    <>
      <strong>{r.label}</strong> · {r.confidence} · {r.method}
      <p>{r.reason}</p>
      <Location nav={nav} id={r.id} line={r.line} column={r.column} />
    </>
  );
  return (
    <>
      <p>
        Paths are shown as declared. Parent paths, redirects and runtime values are not combined.
        Custom routing, wrappers, generated paths or unsupported frameworks can be missing. Entry
        roots follow Architecture settings.
      </p>
      <h3>Entry points ({data.entries.length})</h3>
      <Records
        items={data.entries}
        render={row}
        empty="No recognized roots. Set entry files in Architecture rules."
      />
      <h3>Route evidence ({data.routes.length})</h3>
      <Records
        items={data.routes}
        render={row}
        empty="No supported route declarations found. Custom routes may exist."
      />
      <h3>Unresolved route configuration ({data.unknown.length})</h3>
      <Records items={data.unknown} render={row} />
    </>
  );
}
