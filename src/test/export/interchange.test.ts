import { it, expect } from "vitest";
import { project } from "../languages/project";
import {
  parseAndValidateSnapshotJson as parse,
  serializeProjectSnapshot as serialize,
} from "../../core/export/snapshot";
import { escapeCsvCell, generateEdgesCsv } from "../../core/export/csv";
import schema from "../../../docs/contracts/graph-1.2.0.schema.json";
it("requires affirmative consent for source and excludes evidence snippets by default", async () => {
  const g = await project({
    "a.ts": "import './b'; import './gone'; // TOP_SECRET",
    "b.ts": "// OTHER_SECRET",
  });
  const redacted = serialize(g);
  expect(redacted).not.toMatch(/TOP_SECRET|OTHER_SECRET/);
  expect(parse(redacted).schemaVersion).toBe(
    schema.$defs.ProjectGraph.properties.schemaVersion.const,
  );
  expect(parse(serialize(g, true)).sourceContents).toEqual(g.sourceContents);
  expect(g.edges[0].evidence[0].codeSnippet).toContain("TOP_SECRET");
  expect(parse(redacted).unresolvedImports[0].codeSnippet).toBe("");
});
it("rejects escaped duplicate keys, too much nesting, binary and inconsistent sources", async () => {
  const g = await project({ "a.ts": "export const bracket='[[['" });
  const raw = serialize(g, true);
  expect(() => parse(raw.replace('{"', '{"\\u006eame":"dup","'))).toThrow(/Duplicate/);
  expect(() => parse("[".repeat(65) + "]".repeat(65))).toThrow(/nesting/);
  for (const source of ["a\u0000b", "wrong\nlines"]) {
    expect(() => parse(JSON.stringify({ ...g, sourceContents: { "a.ts": source } }))).toThrow(
      /source/,
    );
  }
  expect(parse(raw).nodes).toHaveLength(1);
});
it("quotes CSV cells and neutralizes hidden formula prefixes in every field", async () => {
  for (const x of ["\u200b@a", "\ufeff=1", " +4", " -4", "\tdata", "  \rEXP", "＝x", "－2"]) {
    expect(escapeCsvCell(x)).toBe(x.includes("\r") ? "\"'" + x + '"' : "'" + x);
  }
  expect(escapeCsvCell('a,"b"\nc')).toBe('"a,""b""\nc"');
  const g = await project({ "a.ts": "import './b'", "b.ts": "" });
  const e = g.edges[0];
  const csv = generateEdgesCsv([
    { ...e, id: "-id", target: "@abc", evidence: [{ ...e.evidence[0], resolutionMethod: "=1" }] },
  ]);
  expect(csv).toContain("\r\n'-id,a.ts,'@abc");
  expect(csv.endsWith("'=1")).toBe(true);
});
