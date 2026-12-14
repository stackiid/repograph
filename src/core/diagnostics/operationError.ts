import { oneOf } from "../contracts/guards";
export const operationStages = [
  "archive",
  "inventory",
  "parser",
  "resolver",
  "analysis",
  "worker",
  "persistence",
  "export",
  "snapshot",
  "security",
] as const;
export type OperationStage = (typeof operationStages)[number];
export const isOperationStage = oneOf(...operationStages);
export class OperationError extends Error {
  constructor(
    readonly stage: OperationStage,
    message: string,
    readonly recovery: string,
  ) {
    super(message);
    this.name = "OperationError";
  }
}
export function describeFailure(err: unknown) {
  if (err instanceof OperationError) return err.message + " " + err.recovery;
  return err instanceof Error ? err.message : "Operation failed. Please retry.";
}
export function checkCancellation(signal?: AbortSignal) {
  if (signal?.aborted) throw new DOMException("Import cancelled.", "AbortError");
}
