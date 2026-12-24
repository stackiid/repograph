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
  const [path, labelX, labelY] = route(props);
  return (
    <>
      <BaseEdge
        {...{
          id,
          style,
          path,
          markerEnd,
          label,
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
