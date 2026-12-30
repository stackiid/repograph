import type { FileNode, SymbolReference } from "../contracts/types";
import type { Observation, ParsedFileResult } from "../parsers/adapterContract";
import { checkCancellation, OperationError } from "../diagnostics/operationError";
import { yieldToBrowser } from "../archive/zipReader";
import type { ModuleBindings } from "./bindings";
import { definitionCatalog, followExport, type Catalog, type Definition } from "./catalog";

type Decision = Pick<SymbolReference, "targetId" | "confidence" | "method" | "explanation">;
function decide(
  file: FileNode,
  q: Observation,
  catalog: Catalog,
  modules: ModuleBindings,
): Decision {
  const fail = (method: string, explanation: string, unsupported = false): Decision => ({
    method,
    explanation,
    confidence: unsupported ? "unsupported" : "unresolved",
  });
  if (q.dynamic)
    return fail(
      "dynamic-expression",
      "Computed target, reflection or indirect invocation requires runtime values.",
      true,
    );
  if (q.blocked) return fail("shadowed-binding", q.blocked);
  const key = q.via || q.qualifier || q.name;
  const owner = q.ownerId ? catalog.byId.get(q.ownerId)?.symbol : undefined;
  const ownMethod =
    !!owner?.scope &&
    owner.kind === "method" &&
    (q.qualifier === "this" || (file.language === "python" && q.qualifier === "self"));
  if (!q.via && !ownMethod && owner?.parameters?.includes(key))
    return fail(
      "parameter",
      "Parameter binding. A callback or runtime value has no unique static target.",
    );
  const links = (modules.get(file.id)?.get(key) ?? []).filter(
    (b) => !b.reexport && (q.kind === "type" || !b.typeOnly),
  );
  if (q.via && links.length !== 1)
    return fail("alias-origin", "No unique import binding for the alias.");
  let candidates: Definition[] = [];
  let method = "lexical-scope";
  if (ownMethod) {
    candidates = catalog
      .local(file.id, q.name)
      .filter((d) => d.symbol.scope === owner?.scope && d.symbol.kind === "method");
    method = "same-class-method";
  } else if (links.length) {
    if (links.length > 1)
      return fail("ambiguous-binding", "Multiple imported bindings share this name.");
    const b = links[0];
    if (!q.qualifier && b.imported === "*" && q.kind === "call" && file.language !== "java")
      return fail("namespace-call", "Namespace imports are not direct function bindings.");
    if (q.qualifier && b.imported !== "*" && file.language !== "python")
      return fail(
        "member-dispatch",
        "An imported object's member depends on its runtime shape.",
        true,
      );
    const name = q.qualifier ? q.name : b.imported === "*" ? q.name : b.imported;
    candidates = followExport(catalog, modules, b.targetFile, name, q.kind === "type");
    if (file.language === "java" && q.qualifier)
      candidates = candidates.filter((c) => c.symbol.scope === q.qualifier);
    method = "import-binding";
  } else {
    if (q.qualifier)
      return fail(
        "member-dispatch",
        "Cannot determine a runtime receiver or its implementation.",
        true,
      );
    const scoped = catalog.local(file.id, q.name);
    let scope = owner ? [owner.scope, owner.name].filter(Boolean).join(".") : "";
    for (;;) {
      candidates = scoped.filter(
        (item) =>
          (item.symbol.scope ?? "") === scope &&
          (item.symbol.kind !== "method" || file.language === "java"),
      );
      if (candidates.length || !scope) break;
      scope = scope.substring(0, scope.lastIndexOf("."));
    }
  }
  if (candidates.length > 1)
    return fail(
      "ambiguous-symbol",
      "Several matching declarations or overloads prevent a unique binding.",
    );
  const hit = candidates[0];
  if (!hit)
    return fail(
      "unresolved-symbol",
      "No unique visible definition in the imported files. External, built-in or generated code may provide it.",
    );
  const s = hit.symbol;
  if (q.kind === "call" && !["function", "method", "component", "hook"].includes(s.kind))
    return fail(
      "indirect-call",
      "Declaration is not a direct function. Its current callable value is unknown.",
    );
  const inferred =
    !["javascript", "typescript", "jsx", "tsx"].includes(file.language) ||
    s.decorated ||
    q.kind === "jsx" ||
    !!q.qualifier ||
    s.kind === "method";
  return {
    targetId: s.id,
    method,
    confidence: inferred ? "inferred" : "confirmed",
    explanation: inferred
      ? "Unique syntactic candidate. Package, receiver or framework conventions can change the runtime binding."
      : "A unique visible declaration matches the static name and scope. Execution is not guaranteed.",
  };
}

export async function indexReferences(
  files: FileNode[],
  parsed: Map<string, ParsedFileResult>,
  bindings: ModuleBindings,
  signal?: AbortSignal,
) {
  const catalog = definitionCatalog(files);
  const references: SymbolReference[] = [];
  const inputs = new Map<string, Observation>();
  for (const [i, file] of files.entries()) {
    if (i && i % 128 === 0) await yieldToBrowser();
    checkCancellation(signal);
    const observations = parsed.get(file.id)?.observations ?? [];
    for (const [ordinal, q] of observations.entries()) {
      if (references.length >= 200000)
        throw new OperationError(
          "analysis",
          "Reference limit exceeded.",
          "Narrow the imported project.",
        );
      const decision = decide(file, q, catalog, bindings);
      if (q.at)
        decision.explanation +=
          " Immutable alias via " + q.at.map((line) => "L" + line).join(", ") + ".";
      if (q.conditional)
        decision.explanation += " Conditional invocation. Execution is not guaranteed.";
      const id = "ref:" + file.id + ":" + ordinal;
      const { kind, ownerId, name, qualifier, line, column, endLine, endColumn } = q;
      references.push({
        id,
        fileId: file.id,
        kind,
        ownerId,
        name,
        qualifier,
        line,
        column,
        endLine,
        endColumn,
        ...decision,
      });
      if (kind === "call") inputs.set(id, q);
    }
  }
  return { references, catalog, inputs };
}
