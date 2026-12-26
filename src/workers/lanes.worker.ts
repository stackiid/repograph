import { pipes, type Wire } from "../core/graph/routing/pipelines";
import type { Card } from "../core/graph/routing/corridors";
// Geometry only. The worker never receives file text, paths or evidence.
self.onmessage = ({ data }: { data: { boxes: Card[]; links: Wire[] } }) =>
  self.postMessage(pipes(data.boxes, data.links));
