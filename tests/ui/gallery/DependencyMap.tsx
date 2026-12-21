import { Button } from "@/shared/ui/controls/Button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileCode } from "@fortawesome/free-solid-svg-icons";
export const files = ["main.tsx", "App.tsx", "Cart.tsx", "useCart.ts", "prices.ts", "tax.ts"];
const links = [
  [0, 1],
  [1, 2],
  [1, 3],
  [2, 3],
  [2, 4],
  [3, 4],
  [4, 5],
];
const flow = [
  [14, 50],
  [38, 50],
  [62, 21],
  [62, 78],
  [86, 50],
  [86, 82],
];
const circle = [
  [18, 22],
  [18, 78],
  [50, 81],
  [50, 17],
  [82, 22],
  [82, 78],
];
const stacked = [
  [26, 13],
  [26, 40],
  [74, 13],
  [74, 59],
  [26, 69],
  [26, 91],
];
export function DependencyMap({
  current,
  pick,
  labels,
  scale,
  layout,
}: {
  current: number;
  pick: (index: number) => void;
  labels: boolean;
  scale: number;
  layout: string;
}) {
  return (
    <>
      {[false, true].map((phone) => {
        const points = phone
          ? layout === "flow"
            ? stacked
            : [
                [26, 12],
                [74, 12],
                [74, 44],
                [26, 44],
                [26, 82],
                [74, 82],
              ]
          : layout === "flow"
            ? flow
            : circle;
        return (
          <div
            className={phone ? "plot phone" : "plot wide"}
            key={String(phone)}
            role="group"
            aria-label="Dependencies"
          >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {links.map(([from, to]) => {
                const [x, y] = points[from],
                  [a, b] = points[to],
                  mid = (a + x) / 2;
                const chosen = from === current || to === current;
                return (
                  <path
                    key={from + "-" + to}
                    d={
                      "M" +
                      x +
                      " " +
                      y +
                      " C" +
                      mid +
                      " " +
                      y +
                      " " +
                      mid +
                      " " +
                      b +
                      " " +
                      a +
                      " " +
                      b
                    }
                    vectorEffect="non-scaling-stroke"
                    fill="none"
                    stroke={chosen ? "var(--action)" : "var(--connector)"}
                    strokeWidth={chosen ? 3 : 1.5}
                    strokeDasharray={chosen ? undefined : "5 4"}
                  />
                );
              })}
            </svg>
            {files.map((name, i) => (
              <Button
                key={name}
                aria-label={name}
                aria-pressed={current === i}
                className={labels ? "file" : "file bare"}
                onClick={() => pick(i)}
                style={{
                  left: points[i][0] + "%",
                  top: points[i][1] + "%",
                  fontSize: scale + "px",
                }}
              >
                <FontAwesomeIcon icon={faFileCode} />
                {labels ? name : null}
              </Button>
            ))}
          </div>
        );
      })}
    </>
  );
}
