import { it, expect } from "vitest";
import { project } from "../languages/project";
import { diagnosticReport } from "../../core/diagnostics/report";
import { failureStage, recordFailure } from "../../core/diagnostics/issues";
import { OperationError } from "../../core/diagnostics/operationError";
import { sample } from "../../core/performance/session";

it("projects only aggregate counts, bounded timings and known issue categories", async () => {
  const sensitive = [
    "CLIENT_INTERNAL",
    "private-file.ts",
    "ghp_" + "a7".repeat(18),
    "person@invalid.test",
    "C:\\Users\\private",
    "/home/private",
    "<script>bad</script>",
  ];
  const raw = sensitive.join(" ");
  const graph = await project(
    { "private-file.ts": "// " + raw },
    { name: raw, sourceOriginLabel: raw },
  );
  graph.diagnostics.push({
    stage: "parser",
    severity: "warning",
    filePath: "private-file.ts",
    message: raw,
    remediation: raw,
    id: raw,
  });
  graph.summary.languageBreakdown[raw] = 1;
  Object.assign(graph.summary.timings, { extra: raw, totalMs: Number.MAX_VALUE });
  recordFailure(graph.summary.timings, new OperationError("export", raw, raw), "archive");
  sample(graph.summary.timings, "saveMs", 12.35);
  const report = diagnosticReport(graph);
  for (const value of sensitive) expect(report).not.toContain(value);
  const data = JSON.parse(report);
  expect(data.appVersion).toBe("2027.01.01.2");
  expect(data.counts).toMatchObject({ files: 1, patternCandidates: 1 });
  expect(data.issues).toContainEqual(expect.objectContaining({ stage: "parser", warnings: 1 }));
  expect(data.issues).toContainEqual(
    expect.objectContaining({ stage: "export", operationFailures: 1 }),
  );
  expect(data.timingsMs).toMatchObject({ saveMs: 12.4 });
  expect(data.timingsMs).not.toHaveProperty("totalMs");
  expect(Object.values(data.capabilities).every((n) => typeof n === "boolean")).toBe(true);
  expect(Object.keys(data).sort()).toEqual([
    "appVersion",
    "capabilities",
    "counts",
    "format",
    "graphSchema",
    "issues",
    "timingsMs",
    "version",
  ]);
});
it("represents failed imports by a fixed category without exception text or file details", () => {
  const report = diagnosticReport(
    undefined,
    failureStage(new Error("example-secret-data"), "snapshot"),
  );
  expect(report).not.toContain("example-secret-data");
  expect(JSON.parse(report)).toMatchObject({
    counts: null,
    timingsMs: {},
    issues: [{ stage: "snapshot", operationFailures: 1 }],
  });
  expect(JSON.parse(diagnosticReport()).issues).toEqual([]);
});
