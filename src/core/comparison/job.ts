import type { ProjectGraph } from "../contracts/types";
import { MAX_SNAPSHOT_BYTES, validateGraph } from "../contracts/validateGraph";
import { readSnapshot } from "../export/snapshot";
import { compareGraphs } from "./compare";
import { fields, list, record, text } from "../contracts/guards";
export type Input = File | ProjectGraph;
export interface ComparisonRequest {
  version: 1;
  before: Input;
  after: Input;
}
export type ComparisonResult = ReturnType<typeof compareGraphs> & { before: string; after: string };
export type Reply = { version: 1; result: ComparisonResult } | { version: 1; error: string };
const strings = list(text, 500000);
const changes = fields<{ added: string[]; removed: string[]; changed: string[] }>({
  added: strings,
  removed: strings,
  changed: strings,
});
export const validResult = fields<ComparisonResult>({
  before: text,
  after: text,
  unknown: strings,
  possible: strings,
  ambiguous: strings,
  files: changes,
  symbols: changes,
  relationships: changes,
});
async function load(input: unknown) {
  if (typeof File !== "undefined" && input instanceof File) {
    if (input.size > MAX_SNAPSHOT_BYTES) throw new Error("Snapshot exceeds 64 MiB.");
    return readSnapshot(await input.text());
  }
  const graph = validateGraph(input);
  return { graph, version: graph.schemaVersion };
}
export async function compareRequest(value: unknown): Promise<ComparisonResult> {
  if (!record(value) || value.version !== 1) throw new Error("Invalid comparison request.");
  const a = await load(value.before),
    b = await load(value.after);
  const label = (v: typeof a) =>
    v.graph.name +
    " · " +
    v.version +
    (v.version === v.graph.schemaVersion ? "" : " migrated to " + v.graph.schemaVersion);
  return { ...compareGraphs(a.graph, b.graph), before: label(a), after: label(b) };
}
