import { expect, it } from "vitest";
import legacy from "../fixtures/legacy-v1.json";
import { project } from "../languages/project";
import { validateGraph } from "../../core/contracts/validateGraph";
import { readSnapshot, serializeProjectSnapshot } from "../../core/export/snapshot";
import { readSource } from "../../core/source/document";
import type { ProjectGraph } from "../../core/contracts/types";

const corruptions: Record<string, (graph: ProjectGraph) => void> = {
  "invented edge kind": ({ edges }) => edges[0].kinds.push("dynamic-import"),
  "duplicate edge kind": ({ edges }) => edges[0].kinds.push(edges[0].primaryKind),
  "unjustified confidence": ({ edges }) => {
    edges[0].confidence = "inferred";
  },
  "unresolved evidence on a resolved edge": ({ edges }) => {
    edges[0].evidence[0].confidence = "unsupported";
  },
  "duplicate statement": ({ edges, summary }) => {
    edges[0].evidence.push({ ...edges[0].evidence[0] });
    summary.totalEvidenceCount++;
  },
  "duplicate endpoints": ({ edges, summary }) => {
    const base = edges[0];
    const evidence = base.evidence.map((item) => ({
      ...item,
      statementId: "new-" + item.statementId,
    }));
    edges.push({ ...base, id: "distinct", evidence });
    summary.resolvedEdgeCount++;
    summary.totalEvidenceCount += evidence.length;
  },
};

it.each(Object.entries(corruptions))("rejects %s even with matching counts", async (_, mutate) => {
  const graph = await project({ "a.ts": "import './b'", "b.ts": "export const b=1" });
  expect(graph.edges[0].confidence).toBe("confirmed");
  mutate(graph);
  expect(() => readSnapshot(JSON.stringify(graph))).toThrow(/relationship/);
});

it("applies relationship validation before upgrading an old format", () => {
  const input = structuredClone(legacy);
  input.edges[0].confidence = "inferred";
  expect(() => readSnapshot(JSON.stringify(input))).toThrow(/relationship/);
});

it("migrates both legacy schemas and retains evidence without source", () => {
  for (const schemaVersion of ["1.0.0", "1.1.0"]) {
    const { graph, version } = readSnapshot(JSON.stringify({ ...legacy, schemaVersion }));
    expect(version).toBe(schemaVersion);
    const fresh = readSnapshot(serializeProjectSnapshot(graph)).graph;
    expect(fresh.schemaVersion).toBe("1.2.0");
    expect(fresh.sourceContents).toEqual({});
    expect(fresh.edges[0].evidence).toHaveLength(2);
    expect(fresh.edges[0].evidence.every((v) => v.codeSnippet === "")).toBe(true);
    expect(validateGraph(fresh)).toEqual(fresh);
  }
});

it("keeps inherited object names distinct from retained source", async () => {
  const graph = await project({ constructor: "local text", toString: "text" });
  const empty = readSnapshot(serializeProjectSnapshot(graph)).graph;
  expect(readSource(graph, "constructor")).toBe("local text");
  expect(readSource(empty, "constructor")).toBeUndefined();
  expect(readSource(empty, "toString")).toBeUndefined();
});
