import { fields, oneOf, optional, positive, text } from "./guards";
import type { FileNode, SymbolReference, DataFlow } from "./types";

const name = (x: unknown): x is string => text(x) && x.length > 0 && x.length <= 16384;
export const flowShape = fields<DataFlow>({
  callId: name,
  kind: oneOf("argument", "assignment", "return"),
  from: name,
  to: name,
  position: optional(positive),
  confidence: oneOf("confirmed", "inferred"),
  explanation: text,
});
export function validFlows(flows: DataFlow[], refs: SymbolReference[], files: FileNode[]) {
  const calls = new Map(refs.map((r) => [r.id, r]));
  const defs = new Map(files.flatMap((f) => f.symbols.map((s) => [s.id, s] as const)));
  const seen = new Set<string>();
  return flows.every((flow) => {
    const ref = calls.get(flow.callId);
    if (!ref?.targetId || ref.kind !== "call" || ref.confidence !== flow.confidence) return false;
    const key = [flow.callId, flow.kind, flow.position].join(":");
    if (seen.has(key)) return false;
    seen.add(key);
    const target = defs.get(ref.targetId);
    if (flow.kind === "argument")
      return !!flow.position && target?.parameters?.[flow.position - 1] === flow.to;
    return (
      flow.position === undefined &&
      target?.name === flow.from &&
      (flow.kind !== "return" || (!!ref.ownerId && defs.get(ref.ownerId)?.name === flow.to))
    );
  });
}
export const referenceShape = fields<SymbolReference>({
  id: name,
  fileId: name,
  name,
  qualifier: optional(name),
  kind: oneOf("call", "read", "jsx", "type"),
  ownerId: optional(name),
  targetId: optional(name),
  line: positive,
  column: positive,
  endLine: positive,
  endColumn: positive,
  confidence: oneOf("confirmed", "inferred", "unresolved", "unsupported"),
  method: name,
  explanation: text,
});
export function validReferences(nodes: Map<string, FileNode>, refs: SymbolReference[]) {
  const owners = new Map<string, string>(),
    seen = new Set<string>();
  const callable = new Set<string>();
  for (const file of nodes.values())
    for (const s of file.symbols) {
      if (
        owners.has(s.id) ||
        !s.name ||
        !s.column ||
        !s.endColumn ||
        !s.endLine ||
        s.scope === undefined ||
        (s.line === s.endLine && s.endColumn < s.column)
      )
        return false;
      owners.set(s.id, file.id);
      if (["method", "function", "component", "hook"].includes(s.kind)) callable.add(s.id);
    }
  for (const ref of refs) {
    const file = nodes.get(ref.fileId);
    if (
      !file ||
      seen.has(ref.id) ||
      ref.endLine > file.lineCount ||
      ref.endLine < ref.line ||
      (ref.line === ref.endLine && ref.endColumn < ref.column)
    )
      return false;
    if (ref.ownerId && owners.get(ref.ownerId) !== ref.fileId) return false;
    if (
      ref.targetId &&
      (!owners.has(ref.targetId) || (ref.kind === "call" && !callable.has(ref.targetId)))
    )
      return false;
    if (!!ref.targetId !== ["confirmed", "inferred"].includes(ref.confidence)) return false;
    seen.add(ref.id);
  }
  return true;
}
