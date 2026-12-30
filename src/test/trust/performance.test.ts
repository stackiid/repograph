import { it, expect } from "vitest";
import { sample, timings } from "../../core/performance/session";
import { project } from "../languages/project";
import { readReply, workerCannotRead } from "../../workers/analysisProtocol";
it("records construction with the current graph and isolates session timings from serialized data", async () => {
  const a = await project({ "app.ts": "import './b'", "b.ts": "" }),
    key = a.summary.timings;
  expect(timings(key).constructionMs).toBeGreaterThanOrEqual(0);
  sample(key, "layoutMs", 2.49);
  sample(key, "saveMs", 0);
  for (const n of [NaN, Infinity, -3]) sample(key, "layoutMs", n);
  expect(timings(key)).toMatchObject({ layoutMs: 2.5, saveMs: 0 });
  expect(timings({ ...key })).not.toHaveProperty("layoutMs");
  expect(JSON.stringify(a)).not.toContain("constructionMs");
  expect(() => readReply({ kind: "complete", version: 1, graph: a, constructionMs: -1 })).toThrow();
});

it("distinguishes an unreadable worker Blob from parser failures and buffer retries", async () => {
  class Blocked extends Blob {
    override slice(start?: number, end?: number) {
      expect([start, end]).toEqual([0, 1]);
      return this;
    }
    override async arrayBuffer(): Promise<ArrayBuffer> {
      throw new DOMException("Unavailable", "NotReadableError");
    }
  }
  expect(await workerCannotRead(new Blocked(["zip"]))).toBe(true);
  for (const input of [new Blob(["zip"]), new Blocked(), new ArrayBuffer(3), {}])
    expect(await workerCannotRead(input)).toBe(false);
});
