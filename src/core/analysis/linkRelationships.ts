import { relationshipKinds } from "../contracts/relationships";
import { rememberBindings, type ModuleBindings } from "../symbols/bindings";
import { callBinder } from "../languages/callBindings";
import { createResolver } from "../languages/resolver";
import { goResolver } from "../resolution/go";
import { javaResolver } from "../resolution/java";
import { pythonStatements } from "../resolution/python";
import {
  type AnalysisOptions,
  type DiagnosticItem,
  type FileNode,
  type RelationshipEdge,
  type RelationshipEvidence,
  type RelationshipKind,
  type UnresolvedImportRecord,
} from "../contracts/types";
import { yieldToBrowser } from "../archive/zipReader";
import { type ParsedFileResult } from "../parsers/adapterRegistry";
import {
  checkCancellation,
  OperationError,
} from "../diagnostics/operationError";
import { resolveImportStatement } from "../resolution/dependencyResolver";

import type { AnalyzeVirtualProjectInput } from "./analysisInput";
import type { TsConfigAliases } from "../contracts/types";
import type { WorkspacePackages } from "../resolution/workspacePackages";
function escapeEdgePart(path: string) {
  return path.replace(/%/g, "%25").replace(/>/g, "%3E");
}

export async function linkRelationships(
  input: AnalyzeVirtualProjectInput,
  options: AnalysisOptions,
  nodes: FileNode[],
  parsedByFile: Map<string, ParsedFileResult>,
  configFor: (file: string) => TsConfigAliases | null,
  packages: WorkspacePackages,
  diagnostics: DiagnosticItem[],
) {
  // Stage 2: Resolve dependencies & link symbol usages back to resolved target modules
  const resolveStart = performance.now();
  input.onProgress?.({
    stage: "resolving-imports",
    message: "Resolving local imports, path aliases, and symbol references...",
  });

  const bindings: ModuleBindings = new Map();
  const bindCalls = callBinder(parsedByFile, bindings);
  const resolve = createResolver(nodes, parsedByFile);
  const go = goResolver(parsedByFile, input.files);
  const java = javaResolver(parsedByFile);
  const fileSet = new Set(nodes.map((n) => n.id));
  const edgeAccumulator = new Map<
    string,
    {
      source: string;
      target: string;
      kinds: Set<RelationshipKind>;
      hasConfirmed: boolean;
      evidence: RelationshipEvidence[];
    }
  >();

  const unresolvedImports: UnresolvedImportRecord[] = [];
  let externalImportCount = 0;
  let unresolvedLocalCount = 0;
  let totalEvidenceCount = 0;

  const pushEvidence = (
    sourceId: string,
    targetId: string,
    ev: RelationshipEvidence,
  ) => {
    totalEvidenceCount += 1;
    if (totalEvidenceCount > 200000)
      throw new OperationError(
        "analysis",
        "Too many relationship statements.",
        "Exclude generated directories and retry.",
      );
    const key = JSON.stringify([sourceId, targetId]);
    let entry = edgeAccumulator.get(key);
    if (!entry) {
      entry = {
        source: sourceId,
        target: targetId,
        kinds: new Set<RelationshipKind>(),
        hasConfirmed: false,
        evidence: [],
      };
      edgeAccumulator.set(key, entry);
    }
    entry.kinds.add(ev.kind);
    if (ev.confidence === "confirmed") {
      entry.hasConfirmed = true;
    }
    entry.evidence.push(ev);
  };

  for (const [index, node] of nodes.entries()) {
    if (index % 60 === 0) await yieldToBrowser();
    checkCancellation(input.signal);
    const parsed = parsedByFile.get(node.id);
    if (!parsed) continue;

    // Map local identifier -> resolved target file ID so JSX/hook/call usages trace accurately
    const localBindingToTargetFile = new Map<
      string,
      { targetId: string; specifier: string }
    >();

    const linkedFiles = new Map<string, string>();
    const statements =
      node.language === "python"
        ? parsed.imports.flatMap(pythonStatements)
        : parsed.imports;
    statements.forEach((stmt, stmtIdx) => {
      const outcome = stmt.referenceMode
        ? resolve(node, stmt)
        : node.language === "go"
          ? go(stmt)
          : node.language === "java"
            ? java(stmt)
            : resolveImportStatement(
                node.id,
                node.language,
                stmt,
                fileSet,
                configFor(node.id),
                packages,
              );

      if (!outcome) return;
      const typeCount = stmt.importedSymbols.filter((s) => s.isTypeOnly).length;
      const role: RelationshipEvidence["role"] =
        stmt.kind === "dynamic-import"
          ? "lazy"
          : typeCount
            ? typeCount === stmt.importedSymbols.length
              ? "type"
              : "mixed"
            : stmt.referenceMode ||
                ![
                  "javascript",
                  "typescript",
                  "jsx",
                  "tsx",
                  "python",
                  "go",
                  "java",
                ].includes(node.language)
              ? "unknown"
              : "value";
      if (outcome.resolvedTargetId) {
        const targetId = outcome.resolvedTargetId;
        if (stmt.referenceMode && stmt.kind === "import")
          linkedFiles.set(targetId, stmt.specifier);
        if (outcome.resolutionMethod !== "vite-worker-entry") {
          rememberBindings(
            bindings,
            node.id,
            targetId,
            stmt,
            node.language === "python",
          );
          for (const sym of stmt.importedSymbols) {
            if (
              sym.local &&
              !sym.isTypeOnly &&
              (stmt.kind !== "re-export" || node.language === "python")
            ) {
              localBindingToTargetFile.set(sym.local, {
                targetId,
                specifier: stmt.specifier,
              });
            }
          }
        }
        const symbolSummary =
          stmt.importedSymbols.length > 0
            ? stmt.importedSymbols.map((s) => s.local || s.imported).join(", ")
            : undefined;

        pushEvidence(node.id, targetId, {
          statementId: `${node.id}:stmt:${stmtIdx}:${stmt.line}`,
          kind: stmt.kind,
          specifier: stmt.specifier,
          symbolName: symbolSummary,
          line: stmt.line,
          column: stmt.column,
          endLine: stmt.endLine,
          endColumn: stmt.endColumn,
          role,
          codeSnippet: stmt.codeSnippet,
          resolutionMethod: outcome.resolutionMethod,
          confidence:
            node.language === "python" && outcome.confidence === "confirmed"
              ? "inferred"
              : outcome.confidence,
          explanation: outcome.explanation,
        });
      } else {
        const reason = outcome.unresolvedReason ?? "missing-local-target";
        if (reason === "external-package") {
          externalImportCount += 1;
        } else {
          unresolvedLocalCount += 1;
          diagnostics.push({
            id: `unres-diag-${node.id}:${stmt.line}:${stmtIdx}`,
            severity: reason === "dynamic-expression" ? "info" : "warning",
            stage: "resolver",
            filePath: node.id,
            line: stmt.line,
            message: outcome.explanation,
          });
        }

        unresolvedImports.push({
          id: `${node.id}:unres:${stmtIdx}:${stmt.line}`,
          sourceFileId: node.id,
          specifier: stmt.specifier,
          kind: stmt.kind,
          line: stmt.line,
          column: stmt.column,
          endLine: stmt.endLine,
          endColumn: stmt.endColumn,
          role,
          codeSnippet: stmt.codeSnippet,
          reason,
          resolutionMethod: outcome.resolutionMethod,
          confidence:
            node.language === "python" && outcome.confidence === "confirmed"
              ? "inferred"
              : outcome.confidence,
          explanation: outcome.explanation,
        });
      }
    });

    if (options.includeSymbolEdges) {
      bindCalls(node.id, parsed, linkedFiles, localBindingToTargetFile);
      parsed.usages.forEach((usage, uIdx) => {
        const linked = localBindingToTargetFile.get(usage.localName);
        if (!linked) return;
        pushEvidence(node.id, linked.targetId, {
          statementId: `${node.id}:usage:${uIdx}:${usage.line}`,
          kind: usage.usageKind,
          specifier: linked.specifier,
          symbolName: usage.localName,
          line: usage.line,
          column: usage.column,
          endLine: usage.endLine,
          endColumn: usage.endColumn,
          role: "value",
          codeSnippet: usage.codeSnippet,
          resolutionMethod: "symbol-binding-trace",
          confidence: "inferred",
          explanation: `Matched by imported name without scope or runtime evaluation: ${usage.usageKind.replace("-", " ")} '${usage.localName}' imported from '${linked.targetId}'.`,
        });
      });
    }
  }

  const assemblyStart = performance.now();
  const rawEdges: RelationshipEdge[] = Array.from(edgeAccumulator.values()).map(
    (item) => {
      const kinds = relationshipKinds.filter((k) => item.kinds.has(k));
      const primaryKind = kinds[0] ?? "import";
      return {
        id: `edge:${escapeEdgePart(item.source)}->${escapeEdgePart(item.target)}`,
        source: item.source,
        target: item.target,
        primaryKind,
        kinds,
        confidence: item.hasConfirmed ? "confirmed" : "inferred",
        inCycle: false,
        evidence: item.evidence.sort((a, b) => a.line - b.line),
      };
    },
  );

  return {
    rawEdges,
    constructionMs: performance.now() - assemblyStart,
    bindings,
    unresolvedImports,
    externalImportCount,
    unresolvedLocalCount,
    totalEvidenceCount,
    resolutionMs: Number((performance.now() - resolveStart).toFixed(1)),
  };
}
