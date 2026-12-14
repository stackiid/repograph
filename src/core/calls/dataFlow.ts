import type { DataFlow, SymbolReference } from "../contracts/types";
import type { Catalog } from "../symbols/catalog";
import type { Observation } from "../parsers/adapterContract";
import { OperationError, checkCancellation } from "../diagnostics/operationError";

export function deriveFlows(
  refs: SymbolReference[],
  catalog: Catalog,
  inputs: Map<string, Observation>,
  signal?: AbortSignal,
) {
  const flows: DataFlow[] = [];
  for (const ref of refs) {
    if (!ref.targetId || ref.kind !== "call") continue;
    checkCancellation(signal);
    const observed = inputs.get(ref.id);
    const target = catalog.byId.get(ref.targetId)?.symbol;
    if (!observed || !target) continue;
    function record(kind: DataFlow["kind"], from: string, to: string, position?: number) {
      if (flows.length >= 200000)
        throw new OperationError(
          "analysis",
          "Flow limit exceeded.",
          "Narrow the project or disable reference indexing.",
        );
      flows.push({
        callId: ref.id,
        kind,
        from,
        to,
        position,
        confidence: ref.confidence === "confirmed" ? "confirmed" : "inferred",
        explanation:
          kind === "argument"
            ? "Identifier at this argument position maps to a declared parameter. Values are not evaluated."
            : "The call expression supplies a syntactic result here. Its runtime value is unknown.",
      });
    }
    const params = target.parameters ?? [];
    const offset = ref.qualifier === "self" && params[0] === "self" ? 1 : 0;
    observed.arguments?.forEach((name, index) => {
      const i = index + offset;
      const parameter = params[i];
      if (name && parameter) record("argument", name, parameter, i + 1);
    });
    if (observed.result) record("assignment", target.name, observed.result);
    if (observed.returns && ref.ownerId) {
      const caller = catalog.byId.get(ref.ownerId)?.symbol;
      if (caller) record("return", target.name, caller.name);
    }
  }
  return flows;
}
