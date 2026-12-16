import { expect, it } from "vitest";
import { project } from "../languages/project";
import { processFile, readFileReply, type FileTask } from "../../workers/fileProtocol";
it("requires a supported version, explicit source choice, valid graph or edge rows, and typed replies", async () => {
  const graph = await project({ "a.ts": "//private" });
  const task: FileTask = { kind: "json", graph, includeSource: false };
  for (const input of [
    { version: 2, task },
    { version: 1, task: { kind: "json", graph } },
    { version: 1, task: { ...task, includeSource: "yes" } },
    { version: 1, task: { kind: "csv", edges: [{}] } },
    { version: 1, task: { kind: "markdown", graph: {} } },
  ]) {
    await expect(processFile(input)).rejects.toThrow();
  }
  const result = await processFile({ version: 1, task });
  expect(readFileReply(task, { version: 1, result })).toBe(result);
  expect(() =>
    readFileReply(task, { version: 1, result: new Blob(["bad"], { type: "text/html" }) }),
  ).toThrow();
  expect(() => readFileReply(task, { version: 2, result })).toThrow();
  expect(() =>
    readFileReply({ kind: "open", file: new File([], "g.json") }, { version: 1, result: {} }),
  ).toThrow();
});
