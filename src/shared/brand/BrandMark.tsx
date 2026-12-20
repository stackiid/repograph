import { brandMark, tabMark } from "@/core/contracts/brand";

export function BrandMark({ size = 32 }: { size?: number }) {
  const small = size <= 20;
  const mark = small ? tabMark : brandMark;
  const grid = small ? 16 : 24;
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox={`0 0 ${grid} ${grid}`}
      fill={mark.ink}
    >
      <rect width={grid} height={grid} rx={small ? 4 : 6} fill={mark.paper} />
      <path
        d={mark.links}
        stroke={mark.ink}
        strokeWidth={mark.stroke}
        strokeLinecap="round"
        fill="none"
      />
      {mark.points.map(([x, y, r]) => (
        <circle key={x + "-" + y} cx={x} cy={y} r={r} />
      ))}
    </svg>
  );
}
