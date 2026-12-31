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
  const shape = props.type === "returnLink" ? "default" : (props.type as keyof typeof routes);
  let caption = label;
  let line = compute?.(
    id,
    props.source,
    props.target,
    shape,
    typeof label === "string" ? label : "",
  );
  // Retain the state on short branches. Full evidence stays in the accessible
  // edge name and inspector even when only the state fits on the canvas.
  const state =
    typeof label === "string" ? label.match(/^(PATH|SEL|Used by|Uses) /)?.[1] : undefined;
  if (state && line && !line.label) {
    caption = state;
    line = compute?.(id, props.source, props.target, shape, state);
  }
  // An occupied port during a drag has no safe route until the card clears it.
  if (compute && !line) return null;
  const [path, labelX, labelY] = line
    ? ([line.d, line.label?.x, line.label?.y] as const)
    : route(props);
  return (
    <>
      {line && (
        <path
          d={line.d}
          fill="none"
          stroke="var(--paper)"
          strokeWidth={5}
          pointerEvents="none"
          aria-hidden="true"
        />
      )}
      <BaseEdge
        {...{
          id,
          style,
          path,
          markerEnd,
          label: line && !line.label ? undefined : caption,
          labelX,
          labelY,
          labelStyle,
          labelBgStyle,
          labelBgPadding,
          labelBgBorderRadius,
        }}
      />
      {line?.stem && (
        <path
          className="pipe-stem"
          d={line.stem}
          fill="none"
          stroke={style?.stroke}
          strokeWidth={2.25}
          pointerEvents="none"
        />
      )}
      {line?.junction && (
        <circle
          cx={line.junction.x}
          cy={line.junction.y}
          r={3.7}
          fill={style?.stroke}
          pointerEvents="none"
        />
      )}
      <Signal path={path} data={data} />
    </>
  );
}
