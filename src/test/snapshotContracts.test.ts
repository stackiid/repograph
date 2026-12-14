import { describe, expect, it } from "vitest";
import legacy from "./fixtures/legacy-v1.json";
import { validateGraph, validateWorkspace } from "../core/contracts/validateGraph";
import { parseAndValidateSnapshotJson, serializeProjectSnapshot } from "../core/export/snapshot";

const fixture = () => structuredClone(legacy);
describe("version 1 graph boundaries", () => {
  it("reads authentic baseline snapshots and full-source workspace records", () => {
    const graph = validateGraph(fixture());
    expect(
      parseAndValidateSnapshotJson(serializeProjectSnapshot(graph, true)).sourceContents,
    ).toEqual(legacy.sourceContents);
    const workspace = {
      schemaVersion: graph.schemaVersion,
      id: graph.id,
      name: graph.name,
      isDemo: false,
      sourceOriginLabel: "ZIP",
      savedAt: graph.analyzedAt,
      nodeCount: graph.nodes.length,
      edgeCount: graph.edges.length,
      includesSourceText: true,
      estimatedBytes: 12000,
      graph,
    };
    expect(validateWorkspace(workspace).graph).toEqual(graph);
    expect(() => validateWorkspace({ ...workspace, nodeCount: 0 })).toThrow();
  });
  it("omits source and statement text without changing the live graph", () => {
    const graph = validateGraph(fixture());
    const restored = parseAndValidateSnapshotJson(serializeProjectSnapshot(graph));
    expect(restored.sourceContents).toEqual({});
    expect(restored.edges.flatMap((e) => e.evidence.map((v) => v.codeSnippet))).toEqual(["", ""]);
    expect(graph.edges[0].evidence[0].codeSnippet).toBeTruthy();
  });
  const invalid: Record<string, (g: typeof legacy) => void> = {
    version: (g) => {
      g.schemaVersion = "2";
    },
    category: (g) => {
      g.nodes[0].category = "new";
    },
    duplicate: (g) => {
      g.nodes.push(g.nodes[0]);
    },
    traversal: (g) => {
      g.nodes[0].path = "../a";
    },
    foreignSource: (g) => {
      Object.assign(g.sourceContents, { foreign: "content" });
    },
    danglingEdge: (g) => {
      g.edges[0].target = "missing";
    },
    invalidSpan: (g) => {
      g.edges[0].evidence[0].line = 999;
    },
    confidence: (g) => {
      g.edges[0].evidence[0].confidence = "certain";
    },
    summary: (g) => {
      g.summary.resolvedEdgeCount++;
    },
    limits: (g) => {
      g.optionsUsed.maxFileCount = -1;
    },
    missingMetrics: (g) => {
      Reflect.deleteProperty(g.nodes[0], "metrics");
    },
  };
  it.each(Object.entries(invalid))("rejects %s", (_, change) => {
    const graph = fixture();
    change(graph);
    expect(() => parseAndValidateSnapshotJson(JSON.stringify(graph))).toThrow();
  });
  it("rejects invalid JSON and non-object roots", () => {
    for (const text of ["{", "null", "[]"])
      expect(() => parseAndValidateSnapshotJson(text)).toThrow();
  });
});
