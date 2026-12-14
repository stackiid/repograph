import { parseJsoncSafe } from "../core/resolution/tsconfig";
import { filterProjectGraphView } from "../core/graph/filterProjectGraphView";
import { createInitialFilterState } from "../features/graph-explorer/defaultFilters";
import { describe, expect, it } from "vitest";
import {
  analyzeExtractedFiles,
  type AnalyzeVirtualProjectInput,
} from "../core/analysis/analyzeProject";
import { evidenceSearch } from "../core/analysis/evidence";
import { adapterFor, adapters, parseWithRecovery } from "../core/parsers/adapterRegistry";
import { generateArchitectureMarkdownReport } from "../core/export/markdown";
import { validateGraph } from "../core/contracts/validateGraph";
import { isAnalysisRequest, readReply } from "../workers/analysisProtocol";
import { DEFAULT_ANALYSIS_OPTIONS } from "../core/contracts/types";

function analyze(
  contents: Record<string, string>,
  extra: Partial<AnalyzeVirtualProjectInput> = {},
) {
  return analyzeExtractedFiles({
    name: "test",
    isDemo: false,
    sourceKind: "zip-upload",
    sourceOriginLabel: "local",
    files: Object.entries(contents).map(([path, content]) => ({
      path,
      content,
      sizeBytes: new TextEncoder().encode(content).length,
    })),
    ...extra,
  });
}
describe("parser and evidence contracts", () => {
  it("uses one registered adapter per advertised language", () => {
    const languages = adapters.flatMap((a) => a.supportedLanguages);
    expect(new Set(languages).size).toBe(languages.length);
    for (const a of adapters) {
      expect(a.limitations).toBeTruthy();
      expect(adapterFor(a.supportedLanguages[0])).toBe(a);
    }
    expect(adapterFor("markdown")).toBeUndefined();
  });
  it("retains good modules beside fatal syntax and metadata-only files", async () => {
    const graph = await analyze({
      "bad.js": "function {",
      "ok.js": "export const a=1",
      "notes.md": "# Text",
    });
    expect(graph.summary).toMatchObject({
      parseErrorCount: 1,
      analyzedFiles: 1,
      metadataOnlyFiles: 1,
    });
    expect(graph.diagnostics.some((d) => d.filePath === "bad.js" && d.remediation)).toBe(true);
    expect(validateGraph(graph)).toBe(graph);
    const adapter = {
      ...adapters[0],
      parseFile() {
        throw new Error("unsupported structure");
      },
    };
    expect(parseWithRecovery(adapter, "fail.ts", "", "typescript")).toMatchObject({
      hadFatalSyntaxError: true,
      diagnostics: [{ filePath: "fail.ts", stage: "parser" }],
    });
  });
  it("supports cancellation before and between stages", async () => {
    await expect(analyze({}, { signal: AbortSignal.abort() })).rejects.toMatchObject({
      name: "AbortError",
    });
    const controller = new AbortController();
    await expect(
      analyze(
        { "a.ts": "const x=1" },
        {
          signal: controller.signal,
          onProgress: (ev) => {
            if (ev.stage === "resolving-imports") controller.abort();
          },
        },
      ),
    ).rejects.toMatchObject({ name: "AbortError" });
  });
  it("preserves confidence and real spans through query and report", async () => {
    const graph = await analyze({
      "main.ts": "import { f } from './util';\nf();\nimport(variable);\nimport './missing';",
      "util.ts": "export function f() {}",
      "readme.md": "hi",
    });
    const evidence = graph.edges[0].evidence;
    expect(evidence.map((e) => [e.line, e.column, e.confidence])).toEqual([
      [1, 1, "confirmed"],
      [2, 1, "inferred"],
    ]);
    expect(graph.unresolvedImports.map((i) => i.confidence)).toEqual(["unsupported", "unresolved"]);
    expect(evidenceSearch(graph, "state:unsupported")).toEqual(new Set(["main.ts", "readme.md"]));
    expect(generateArchitectureMarkdownReport(graph)).toContain(
      "main.ts:2:1 to util.ts (call-reference, inferred",
    );
  });
  it("validates versioned worker messages in both directions", async () => {
    const request = {
      version: 1,
      archive: new Uint8Array(),
      meta: { name: "zip", sourceKind: "zip-upload", sourceOriginLabel: "local" },
      options: DEFAULT_ANALYSIS_OPTIONS,
    };
    expect(isAnalysisRequest(request)).toBe(true);
    expect(isAnalysisRequest({ ...request, version: 2 })).toBe(false);
    expect(isAnalysisRequest({ ...request, options: {} })).toBe(false);
    expect(
      readReply({ version: 1, kind: "complete", graph: await analyze({ "a.ts": "let x=1" }) }).kind,
    ).toBe("complete");
    expect(() => readReply({ version: 1, kind: "progress", event: { stage: "bad" } })).toThrow();
    expect(() => readReply({ version: 1, kind: "complete", graph: {} })).toThrow();
  });
});
describe("workspace and dependency resolution", () => {
  const files = {
    "apps/a/index.ts":
      'import "@acme/core";\nexport * from "@acme/core/data";\nconst p=require("./helper");\nimport("./helper");',
    "apps/a/helper.ts": "export const helper=3",
    "packages/core/package.json": JSON.stringify({
      name: "@acme/core",
      exports: { ".": "./index.ts", "./data": "./data.ts" },
    }),
    "packages/core/index.ts": "export {}",
    "packages/core/data.ts": "export {}",
  };
  it("resolves scoped manifests, subpath exports, re-exports, require and literal imports", async () => {
    const g = await analyze(files);
    expect(g.edges).toHaveLength(3);
    expect(g.edges.find((e) => e.target.endsWith("data.ts"))?.primaryKind).toBe("re-export");
    expect(g.edges.find((e) => e.target.includes("helper"))?.kinds).toEqual([
      "import",
      "dynamic-import",
    ]);
    expect(g.edges.find((e) => e.target.includes("packages"))?.confidence).toBe("inferred");
  });
  it("reports duplicate package names, absent exports and competing extensions", async () => {
    const g = await analyze({
      ...files,
      "another/package.json": files["packages/core/package.json"],
      "apps/a/helper.js": "export {}",
    });
    expect(g.unresolvedImports.every((i) => i.reason === "ambiguous-target")).toBe(true);
    expect(g.edges).toHaveLength(0);
    const h = await analyze({ ...files, "apps/a/index.ts": 'import "@acme/core/private"' });
    expect(h.unresolvedImports[0]).toMatchObject({
      reason: "unsupported-export",
      confidence: "unsupported",
    });
  });
  it("uses the nearest config and keeps invalid config diagnostics", async () => {
    const result = await analyze({
      "tsconfig.json": "{broken",
      "apps/test/tsconfig.json": '{"compilerOptions":{"baseUrl":".","paths":{"a/*":["lib/*"]}}}',
      "apps/test/main.ts": 'import "a/util";import "a/missing";import "../../../outside";',
      "apps/test/lib/util.ts": "export {}",
      "outside.ts": "export {}",
    });
    expect(result.edges.map((e) => e.target)).toEqual(["apps/test/lib/util.ts"]);
    expect(result.unresolvedImports).toHaveLength(2);
    expect(result.diagnostics.some((d) => d.filePath === "tsconfig.json")).toBe(true);
  });
  it("does not bind a missing Python package to an unrelated sibling", async () => {
    const g = await analyze({
      "pkg/main.py": "from .missing import helper",
      "pkg/helper.py": "pass",
    });
    expect(g.edges).toHaveLength(0);
    expect(g.unresolvedImports[0].reason).toBe("missing-local-target");
  });
  it("resolves Python absolute and relative imports with stable identities", async () => {
    const py = {
      "pkg/main.py": "from .util import hello\nimport pkg.util\nhello()",
      "pkg/util.py": "def hello(): pass",
      "pkg/__init__.py": "",
    };
    const g = await analyze(py);
    expect(g.edges[0].target).toBe("pkg/util.py");
    expect(g.edges[0].evidence).toHaveLength(3);
    expect(g.edges).toEqual((await analyze(py)).edges);
  });
});

it("preserves punctuation in JSONC strings and rejects incomplete comments", () => {
  expect(parseJsoncSafe('{"path":"a,]b","next":1, /*ok*/}')).toEqual({ path: "a,]b", next: 1 });
  expect(parseJsoncSafe("{} /* unfinished")).toBeNull();
  expect(parseJsoncSafe("[]")).toBeNull();
});
it("preserves a structured worker error stage and rejects unknown ones", () => {
  const failure = {
    version: 1,
    kind: "error",
    stage: "archive",
    message: "Bad ZIP",
    recovery: "Try another ZIP",
  };
  expect(readReply(failure)).toEqual(failure);
  expect(() => readReply({ ...failure, stage: "other" })).toThrow();
});
it("keeps evidence and source line counts consistent for non-LF JavaScript", async () => {
  const graph = await analyze({
    "main.js": "// first\r// second\u2028import './lib';",
    "lib.js": "export const x=1",
  });
  expect(graph.edges[0].evidence[0].line).toBe(3);
});

it("keeps dynamic Python references unsupported and metadata coverage explicit", async () => {
  const graph = await analyze({
    "main.py": "importlib.import_module(target)",
    "intro.md": "# Intro",
  });
  expect(graph.unresolvedImports[0]).toMatchObject({
    confidence: "unsupported",
    line: 1,
    column: 11,
    reason: "dynamic-expression",
  });
  expect(graph.summary.metadataOnlyFiles).toBe(1);
});
it("recomputes visible confidence and folded metrics without altering the canonical graph", async () => {
  const graph = await analyze({
    "main.ts": "import {f} from './util/lib'; f();",
    "util/lib.ts": "export function f(){}",
  });
  const view = filterProjectGraphView(graph, {
    ...createInitialFilterState(),
    enabledRelationshipKinds: ["call-reference"],
    collapsedDirectories: ["util"],
  });
  expect(view.edges[0].confidence).toBe("inferred");
  expect(view.nodes.find((n) => n.id === "[dir]:util")?.metrics.instability).toBe(0);
  expect(graph.edges[0].confidence).toBe("confirmed");
  expect(graph.nodes[1].id).toBe("util/lib.ts");
});
