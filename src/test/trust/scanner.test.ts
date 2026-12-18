import { it, expect } from "vitest";
import { analyzeZipProject } from "../../core/analysis/analyzeProject";
import JSZip from "jszip";
import { project } from "../languages/project";
import { maskText, scanFileForSecretPatterns } from "../../core/security/secretScanner";
import { validExclusions } from "../../core/security/exclusions";
import { serializeProjectSnapshot } from "../../core/export/snapshot";
import { projectSearch } from "../../core/search/projectSearch";
import { validateGraph } from "../../core/contracts/validateGraph";
const token = "ghp_" + "7a".repeat(17);
const secret = "3ab9+".repeat(5);
it("handles long lines, duplicate assignments, multiple matches, PEM and mixed breaks without moving coordinates", () => {
  const raw = [
    "x".repeat(5000) + " " + token + " " + token,
    "api_key='" + secret + "'",
    "-----BEGIN PRIVATE KEY-----",
    "private-body",
    "-----END PRIVATE KEY-----",
    "visible",
  ].join("\r\n");
  const findings = scanFileForSecretPatterns("a", raw);
  expect(findings.map((f) => f.line)).toEqual([1, 1, 2, 3]);
  expect(new Set(findings.map((f) => f.id)).size).toBe(4);
  const masked = maskText(raw);
  expect(masked.length).toBe(raw.length);
  expect(masked.split("\r\n")[5]).toBe("visible");
  for (const key of [token, secret, "private-body"])
    expect(masked + JSON.stringify(findings)).not.toContain(key);
});
it("covers named families and rejects obvious sample values", () => {
  for (const value of [
    "AKIA" + "AN35".repeat(4),
    "github_pat_" + "az4".repeat(12),
    "sk_test_" + "xz35".repeat(5),
    "xoxb-" + "35-".repeat(9),
    "Bearer " + secret,
  ])
    expect(scanFileForSecretPatterns("test", value)).toHaveLength(1);
  for (const value of [
    "api_key = 'example_very_long_test_fixture'",
    "secret_key = " + "x".repeat(30),
    "access_token=short",
    "irrelevant=" + secret,
  ])
    expect(scanFileForSecretPatterns("test", value)).toEqual([]);
});
it("keeps local exclusions out of snapshots and honors directory boundaries and scanner opt-out", async () => {
  const files = { "docs/test.ts": token, "docs2/lib.ts": token, "a.env": token };
  const g = await project(files, { options: { scanExclusions: ["docs/", "a.env"] } });
  expect(g.secretFindings.map((f) => f.filePath)).toEqual(["docs2/lib.ts"]);
  expect(g.nodes).toHaveLength(3);
  expect(g.optionsUsed).not.toHaveProperty("scanExclusions");
  expect(g.diagnostics.find((d) => d.id === "scanner-skip")?.message).toMatch(/^2 /);
  expect((await project(files, { options: { scanSecretPatterns: false } })).secretFindings).toEqual(
    [],
  );
  for (const entry of ["../folder/", "/absolute/", "a/*", "a/../b", "C:/path", ""])
    expect(validExclusions([entry])).toBe(false);
});
it("keeps matching text out of findings, analysis-only JSON, inline evidence and search, preserving explicit source export", async () => {
  const raw = "import './lib'; // " + token + "\nconst api_key='" + secret + "'";
  const g = await project({ "src/app.ts": raw, "src/lib.ts": "" });
  expect(g.sourceContents["src/app.ts"]).toBe(raw);
  expect(g.secretFindings).toHaveLength(2);
  const search = await projectSearch(g, { mode: "source", query: "api_key", matchCase: false });
  expect(search.hits).toHaveLength(1);
  for (const value of [token, secret]) {
    expect(
      serializeProjectSnapshot(g) + JSON.stringify([g.edges, g.diagnostics, search]),
    ).not.toContain(value);
    expect(serializeProjectSnapshot(g, true)).toContain(value);
  }
  g.secretFindings[0].maskedPreview = token;
  expect(() => validateGraph(g)).toThrow();
});
it("bounds candidate retention with a visible warning", async () => {
  const graph = await project({ "test.md": (token + "\n").repeat(503) });
  expect(graph.secretFindings).toHaveLength(500);
  expect(graph.diagnostics.some((d) => d.id === "scanner-limit")).toBe(true);
});
it("passes resource limits separately from private exclusion preferences through ZIP extraction", async () => {
  const zip = await new JSZip()
    .file("fixtures/test.ts", token)
    .file("src/test.ts", token)
    .generateAsync({ type: "uint8array" });
  const g = await analyzeZipProject(
    zip,
    { name: "example", sourceKind: "zip-upload", sourceOriginLabel: "fixture" },
    { scanExclusions: ["fixtures/"] },
  );
  expect(g.nodes).toHaveLength(2);
  expect(g.secretFindings.map((f) => f.filePath)).toEqual(["src/test.ts"]);
});
