import { Signal } from "./motion/SignalEdge";
import { BaseEdge, type EdgeProps } from "@xyflow/react";
// A direct segment between opposed handles would run through both cards.
// Reserve an outside lane for return arrows and self-references.
export function ReturnEdge({
  data,
  id,
  sourceX: x,
  sourceY: y,
  targetX: u,
  targetY: v,
  style,
  markerEnd,
  label,
  labelStyle,
  labelBgStyle,
  labelBgPadding,
  labelBgBorderRadius,
}: EdgeProps) {
  const lane = Math.max(y, v) + 71;
  const path =
    "M " +
    x +
    " " +
    y +
    " Q " +
    (x + 25) +
    " " +
    y +
    " " +
    (x + 25) +
    " " +
    (y + 20) +
    " V " +
    (lane - 16) +
    " Q " +
    (x + 25) +
    " " +
    lane +
    " " +
    x +
    " " +
    lane +
    " H " +
    u +
    " Q " +
    (u - 25) +
    " " +
    lane +
    " " +
    (u - 25) +
    " " +
    (lane - 16) +
    " V " +
    (v + 20) +
    " Q " +
    (u - 25) +
    " " +
    v +
    " " +
    u +
    " " +
    v;
  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        markerEnd={markerEnd}
        style={style}
        label={label}
        labelX={(x + u) / 2}
        labelY={lane}
        labelStyle={labelStyle}
        labelBgStyle={labelBgStyle}
        labelBgPadding={labelBgPadding}
        labelBgBorderRadius={labelBgBorderRadius}
      />
      <Signal path={path} data={data} />
    </>
  );
}
