import { useLayoutEffect } from "react";
import type { AnalysisTimings } from "@/core/contracts/analysis";
import { sample } from "@/core/performance/session";
export function useLayoutSample(
  key: AnalysisTimings,
  measurement: { elapsed: number; end: number },
) {
  useLayoutEffect(() => {
    sample(key, "layoutMs", measurement.elapsed);
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() =>
        sample(key, "renderMs", performance.now() - measurement.end),
      );
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [measurement, key]);
}
