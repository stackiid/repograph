import { useEffect, useMemo, useState } from "react";
import type { Card } from "@/core/graph/routing/corridors";
import { mapPipes as pipes } from "@/core/graph/routing/mapPipes";
import { type Pipe, type Wire } from "@/core/graph/routing/pipelines";
import LaneWorker from "@/workers/lanes.worker?worker&inline";

const empty: Pipe[] = [];
export function usePipes(cards: Card[], links: Wire[], large: boolean) {
  const [result, set] = useState<{ cards: Card[]; links: Wire[]; paths: Pipe[] }>();
  useEffect(() => {
    if (!large || !links.length) {
      set(undefined);
      return;
    }
    let cancelled = false,
      worker: Worker | undefined;
    const finish = (paths: Pipe[]) => {
      worker?.terminate();
      if (!cancelled) set({ cards, links, paths });
    };
    function fallback() {
      if (!cancelled) finish(pipes(cards, links));
    }
    try {
      const index = new Map(cards.map((c, i) => [c.id, String(i)]));
      worker = new LaneWorker();
      worker.onerror = (e) => {
        e.preventDefault();
        fallback();
      };
      worker.onmessageerror = fallback;
      worker.onmessage = ({ data }: { data: Pipe[] }) => {
        for (const p of data) p.id = links[Number(p.id)].id;
        finish(data);
      };
      worker.postMessage({
        boxes: cards.map((c, i) => ({ ...c, id: String(i) })),
        links: links.map((l, i) => ({
          id: String(i),
          source: index.get(l.source),
          target: index.get(l.target),
        })),
      });
    } catch {
      fallback();
    }
    return () => {
      cancelled = true;
      worker?.terminate();
    };
  }, [cards, links, large]);
  return useMemo(
    () =>
      !large
        ? pipes(cards, links)
        : result?.cards === cards && result.links === links
          ? result.paths
          : empty,
    [large, cards, links, result],
  );
}
