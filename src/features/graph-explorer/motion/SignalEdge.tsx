import { useContext } from "react";
import { Routing } from "./useRoutes";
import {
  BaseEdge,
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
  type EdgeProps,
} from "@xyflow/react";
const routes = { default: getBezierPath, straight: getStraightPath, smoothstep: getSmoothStepPath };

// Use the same geometry as the hit area. A single rounded dash travels from
// the source handle to the target without moving the evidence dashes.
export function Signal({ path, data }: Pick<EdgeProps, "data"> & { path: string }) {
  if (typeof data?.phase !== "number") return null;
  return (
    <path
      aria-hidden="true"
      pointerEvents="none"
      className="rg-signal"
      data-cycle={data.cycle || undefined}
      d={path}
      pathLength={100}
      fill="none"
      strokeLinecap="round"
      strokeWidth="5.5"
      strokeDasharray="0.12 99.88"
      style={{ animationDelay: -data.phase + "ms" }}
    />
  );
}
export function SignalEdge(props: EdgeProps) {
  const {
    id,
    style,
    markerEnd,
    label,
    labelStyle,
    labelBgStyle,
    labelBgPadding,
    labelBgBorderRadius,
    data,
  } = props;
  const route = routes[props.type as keyof typeof routes] ?? getBezierPath;
  const compute = useContext(Routing);
  const line = compute?.(
    id,
    props.source,
    props.target,
    props.type === "returnLink" ? "default" : (props.type as keyof typeof routes),
    typeof label === "string" ? label : "",
  );
  const [path, labelX, labelY] = line
    ? ([line.d, line.label?.x, line.label?.y] as const)
    : route(props);
  return (
    <>
      <BaseEdge
        {...{
          id,
          style,
          path,
          markerEnd,
          label: line && !line.label ? undefined : label,
          labelX,
          labelY,
          labelStyle,
          labelBgStyle,
          labelBgPadding,
          labelBgBorderRadius,
        }}
      />
      <Signal path={path} data={data} />
    </>
  );
}
