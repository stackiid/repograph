import { it, expect } from "vitest";
import { registerExtensions } from "../../core/extensions/registry";
import { extensions } from "../../core/extensions/builtins";
import { execute, facts } from "../../core/extensions/run";
import { parseWithRecovery, adapters } from "../../core/parsers/adapterRegistry";
import { project } from "../languages/project";
import type { AnalysisExtension } from "../../core/extensions/contracts";
const sample: AnalysisExtension = {
  kind: "analyzer",
  api: 1,
  title: "Measure",
  id: "measure",
  run: () => "ok",
};
it("isolates incompatible versions, conflicting IDs, remote declarations and duplicate languages", () => {
  const result = registerExtensions([
    sample,
    sample,
    { ...sample, id: "https://example.test" },
    { ...sample, id: "bad", api: JSON.parse("2") },
    extensions.installed[0],
    {
      api: 1,
      id: "duplicate",
      title: "A",
      kind: "parser",
      adapter: { ...adapters[0], id: "duplicate" },
    },
  ]);
  expect(result.installed.map((x) => x.id)).toEqual(["measure", "babel-js-ts"]);
  expect(result.rejected).toHaveLength(4);
});
it("runs the four reviewed contracts on real facts and keeps failed plugins isolated", async () => {
  const input = facts(await project({ "a.ts": "import './b'", "b.ts": "export const b=1" }));
  expect(Object.isFrozen(input[0])).toBe(true);
  expect(
    execute(
      {
        ...sample,
        run: () => {
          throw Error("private");
        },
      },
      input,
    ),
  ).toEqual({ kind: "error", message: "Extension failed. Other tools are available." });
  expect(
    execute({ ...sample, kind: "overlay", run: () => [{ id: "absent", label: "bad" }] }, input)
      .kind,
  ).toBe("error");
  expect(
    execute({ ...sample, kind: "exporter", run: () => ({ files: Infinity }) }, input).kind,
  ).toBe("error");
  const results = extensions.installed.map((x) => execute(x, input));
  expect(results.find((r) => r.kind === "marks")).toMatchObject({
    badges: [{ id: "b.ts", label: "1 direct consumer" }],
  });
  expect(results.find((r) => r.kind === "json")).toMatchObject({
    content: expect.stringContaining('"files": 2'),
  });
  expect(
    parseWithRecovery(
      {
        ...adapters[0],
        parseFile() {
          throw new Error("private");
        },
      },
      "a.ts",
      "",
      "typescript",
    ).hadFatalSyntaxError,
  ).toBe(true);
  expect(results.every((r) => r.kind !== "error")).toBe(true);
});
