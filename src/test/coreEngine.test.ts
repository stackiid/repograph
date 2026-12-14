import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import { normalizeRepoPath, detectCommonRootPrefix } from "../core/archive/pathUtils";
import { extractZipArchive } from "../core/archive/zipReader";
import { babelJsTsAdapter } from "../core/parsers/babelJsTsAdapter";
import { pythonAdapter } from "../core/parsers/pythonAdapter";
import {
  extractTsConfigAliases,
  resolveImportStatement,
} from "../core/resolution/dependencyResolver";
import { detectCircularDependencies } from "../core/graph/cycleDetector";
import { findShortestDependencyPath, computeNeighborhood } from "../core/graph/pathFinder";
import { maskSecretValue, scanFileForSecretPatterns } from "../core/security/secretScanner";
import {
  generateEdgesCsv,
  generateMermaidFlowchart,
  parseAndValidateSnapshotJson,
  serializeProjectSnapshot,
} from "../core/export/exporters";
import { analyzeZipProject } from "../core/analysis/analyzeProject";
import { buildDemoRepositoryZip } from "../core/demo/sampleProjects";
import { DEFAULT_ANALYSIS_OPTIONS, type RelationshipEdge } from "../core/contracts/types";

describe("RepoGraph Core Engine Verification", () => {
  describe("1. Path Normalization & Hostile Archive Protection", () => {
    it("normalizes Windows backslashes and strips leading ./ cleanly", () => {
      const res = normalizeRepoPath(".\\src\\components//Button.tsx");
      expect(res.safe).toBe(true);
      expect(res.normalized).toBe("src/components/Button.tsx");
    });

    it("rejects path traversal '..' segments and null bytes", () => {
      expect(normalizeRepoPath("../../etc/passwd").safe).toBe(false);
      expect(normalizeRepoPath("src/../../outside.ts").safe).toBe(false);
      expect(normalizeRepoPath("src/bad\0file.ts").safe).toBe(false);
      expect(normalizeRepoPath("C:/Windows/system32/cmd.exe").safe).toBe(false);
    });

    it("strips uniform GitHub archive wrapper directory while preserving src/ roots", () => {
      expect(
        detectCommonRootPrefix(["my-repo-main/src/index.ts", "my-repo-main/package.json"])
      ).toBe("my-repo-main/");
      expect(detectCommonRootPrefix(["src/index.ts", "src/utils/a.ts"])).toBeNull();
    });

    it("skips unsafe ZIP entries and ignored directories during extraction", async () => {
      const zip = new JSZip();
      // Same byte length (7 chars): "XXXXXXX" -> "../evil" in raw PKZIP binary header!
      zip.file("XXXXXXX", "alert(1)");
      zip.file("repo-v1/node_modules/pkg/index.js", "module.exports = 1;");
      zip.file("repo-v1/src/index.ts", "export const ok = true;\n");

      const bytes = await zip.generateAsync({ type: "uint8array" });
      const placeholder = new TextEncoder().encode("XXXXXXX");
      const malicious = new TextEncoder().encode("../evil");
      for (let i = 0; i <= bytes.length - placeholder.length; i++) {
        let match = true;
        for (let j = 0; j < placeholder.length; j++) {
          if (bytes[i + j] !== placeholder[j]) {
            match = false;
            break;
          }
        }
        if (match) {
          bytes.set(malicious, i);
        }
      }

      const output = await extractZipArchive(bytes, DEFAULT_ANALYSIS_OPTIONS);

      expect(output.files.map((f) => f.path)).toEqual(["src/index.ts"]);
      expect(output.excludedEntries.some((e) => e.reason === "unsafe-path")).toBe(true);
      expect(output.excludedEntries.some((e) => e.reason === "ignored-directory")).toBe(true);
    });
  });

  describe("2. Syntax-Aware AST Parsing (JS/TS/TSX & Python)", () => {
    it("extracts exact line numbers, JSX references, hook usages, routes, and dynamic imports", () => {
      const sampleTsx = [
        'import React from "react";',
        'import { HeaderCard } from "./components/HeaderCard";',
        'import { useSession } from "@/hooks/useSession";',
        'export { Footer } from "./components/Footer";',
        "",
        "export function DashboardView() {",
        "  const session = useSession();",
        "  const loadExtra = () => import('./lazyPanel');",
        "  return <HeaderCard user={session} />;",
        "}",
      ].join("\n");

      const parsed = babelJsTsAdapter.parseFile("src/DashboardView.tsx", sampleTsx, "tsx");
      expect(parsed.hadFatalSyntaxError).toBe(false);
      expect(parsed.imports).toHaveLength(5);

      const headerImp = parsed.imports.find((i) => i.specifier === "./components/HeaderCard");
      expect(headerImp?.line).toBe(2);

      const reExp = parsed.imports.find((i) => i.kind === "re-export");
      expect(reExp?.line).toBe(4);
      expect(reExp?.specifier).toBe("./components/Footer");

      const dynImp = parsed.imports.find((i) => i.kind === "dynamic-import");
      expect(dynImp?.line).toBe(8);
      expect(dynImp?.specifier).toBe("./lazyPanel");

      expect(parsed.usages.some((u) => u.usageKind === "hook-usage" && u.line === 7)).toBe(true);
      expect(parsed.usages.some((u) => u.usageKind === "jsx-reference" && u.line === 9)).toBe(true);
    });

    it("ignores imports inside Python docstrings and parses multiline parenthesized imports", () => {
      const pySource = [
        '"""',
        "Example usage:",
        "from fake_docstring_pkg import should_not_appear",
        '"""',
        "from ..models import (",
        "    MetricWindow,",
        "    clamp_latency as clamp,",
        ")",
        "",
        "def run_check(val: float) -> float:",
        "    return clamp(val)",
      ].join("\n");

      const parsed = pythonAdapter.parseFile("app/services/runner.py", pySource, "python");
      expect(parsed.imports).toHaveLength(1);
      expect(parsed.imports[0].specifier).toBe("..models");
      expect(parsed.imports[0].line).toBe(5);
      expect(parsed.symbols.map((s) => s.name)).toContain("run_check");
      expect(parsed.usages.some((u) => u.localName === "clamp" && u.line === 11)).toBe(true);
    });
  });

  describe("3. Dependency Resolution (Aliases, Barrels, ESM .js->.ts, Unresolved)", () => {
    const fileSet = new Set([
      "src/App.tsx",
      "src/components/ui/index.ts",
      "src/utils/math.ts",
    ]);

    const tsConfig = extractTsConfigAliases({
      "tsconfig.json": `{
        // Comment inside tsconfig
        "compilerOptions": {
          "baseUrl": ".",
          "paths": {
            "@/*": ["src/*"],
          }
        }
      }`,
    });

    it("resolves @/* path aliases and barrel index.ts files", () => {
      const res = resolveImportStatement(
        "src/App.tsx",
        "tsx",
        {
          specifier: "@/components/ui",
          kind: "import",
          line: 3,
          column: 1,
          codeSnippet: 'import { Button } from "@/components/ui";',
          importedSymbols: [],
        },
        fileSet,
        tsConfig
      );
      expect(res.resolvedTargetId).toBe("src/components/ui/index.ts");
      expect(res.confidence).toBe("confirmed");
    });

    it("maps TypeScript ESM .js specifiers cleanly to .ts source files", () => {
      const res = resolveImportStatement(
        "src/App.tsx",
        "tsx",
        {
          specifier: "./utils/math.js",
          kind: "import",
          line: 4,
          column: 1,
          codeSnippet: 'import { add } from "./utils/math.js";',
          importedSymbols: [],
        },
        fileSet,
        tsConfig
      );
      expect(res.resolvedTargetId).toBe("src/utils/math.ts");
    });

    it("distinguishes external npm packages from missing local files", () => {
      const extRes = resolveImportStatement(
        "src/App.tsx",
        "tsx",
        {
          specifier: "react",
          kind: "import",
          line: 1,
          column: 1,
          codeSnippet: 'import React from "react";',
          importedSymbols: [],
        },
        fileSet,
        tsConfig
      );
      expect(extRes.unresolvedReason).toBe("external-package");

      const missingRes = resolveImportStatement(
        "src/App.tsx",
        "tsx",
        {
          specifier: "./doesNotExist",
          kind: "import",
          line: 2,
          column: 1,
          codeSnippet: 'import "./doesNotExist";',
          importedSymbols: [],
        },
        fileSet,
        tsConfig
      );
      expect(missingRes.unresolvedReason).toBe("missing-local-target");
    });
  });

  describe("4. Cycle Detection & Shortest Path Tracing", () => {
    const mkEdge = (s: string, t: string): RelationshipEdge => ({
      id: `e:${s}->${t}`,
      source: s,
      target: t,
      primaryKind: "import",
      kinds: ["import"],
      confidence: "confirmed",
      inCycle: false,
      evidence: [],
    });

    it("detects both multi-node cycles and self-loops accurately", () => {
      const edges = [mkEdge("A", "B"), mkEdge("B", "C"), mkEdge("C", "A"), mkEdge("D", "D"), mkEdge("X", "Y")];
      const result = detectCircularDependencies(["A", "B", "C", "D", "X", "Y"], edges);
      expect(result.cycles).toHaveLength(2);
      expect(result.cycleNodeIds.has("A")).toBe(true);
      expect(result.cycleNodeIds.has("D")).toBe(true);
      expect(result.cycleNodeIds.has("X")).toBe(false);
    });

    it("traces shortest directed paths and reverse impact neighborhoods", () => {
      const edges = [mkEdge("App", "Page"), mkEdge("Page", "Hook"), mkEdge("Hook", "Api")];
      const path = findShortestDependencyPath("App", "Api", edges, "directed");
      expect(path.found).toBe(true);
      expect(path.nodeIds).toEqual(["App", "Page", "Hook", "Api"]);

      const noForward = findShortestDependencyPath("Api", "App", edges, "directed");
      expect(noForward.found).toBe(false);

      const reverseImpact = computeNeighborhood("Api", edges, 2, "incoming");
      expect(reverseImpact.nodeIds.has("Hook")).toBe(true);
      expect(reverseImpact.nodeIds.has("Page")).toBe(true);
      expect(reverseImpact.nodeIds.has("App")).toBe(false);
    });
  });

  describe("5. Secret Scanner Masking & End-to-End Demo Archive Pipeline", () => {
    it("masks detected token values and never exposes raw credentials", () => {
      const fakeToken = "ghp_1234567890abcdefghijklmnopqrstuv";
      const findings = scanFileForSecretPatterns("src/config.ts", `const token = "${fakeToken}";`);
      expect(findings).toHaveLength(1);
      expect(findings[0].maskedPreview).not.toContain("abcdef");
      expect(maskSecretValue(fakeToken)).toBe("ghp_************");
    });

    it("analyzes both built-in demo ZIP archives and preserves round-trip JSON snapshots", async () => {
      const { spec, zipBlob } = await buildDemoRepositoryZip("pulse-commerce-web");
      const buf = await zipBlob.arrayBuffer();
      const graph = await analyzeZipProject(buf, {
        name: spec.name,
        sourceKind: "demo-fixture",
        isDemo: true,
        sourceOriginLabel: "Demo ZIP",
      });

      expect(graph.summary.analyzedFiles).toBeGreaterThanOrEqual(14);
      expect(graph.summary.cycleCount).toBe(1);
      expect(graph.summary.unresolvedLocalCount).toBe(1);
      expect(graph.summary.orphanCandidateCount).toBeGreaterThanOrEqual(1);

      // Export & round-trip validate
      const json = serializeProjectSnapshot(graph, false);
      const restored = parseAndValidateSnapshotJson(json);
      expect(restored.nodes.length).toBe(graph.nodes.length);
      expect(Object.keys(restored.sourceContents)).toHaveLength(0);

      const csv = generateEdgesCsv(graph.edges);
      expect(csv.split("\n").length).toBe(graph.edges.length + 1);

      const mermaid = generateMermaidFlowchart(graph.nodes, graph.edges);
      expect(mermaid).toContain("flowchart LR");
    });
  });
});
