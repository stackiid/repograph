import type { ConfidenceLevel } from "./relationships";

export interface DataFlow {
  callId: string;
  kind: "argument" | "assignment" | "return";
  from: string;
  to: string;
  position?: number;
  confidence: "confirmed" | "inferred";
  explanation: string;
}
export interface SymbolReference {
  id: string;
  fileId: string;
  name: string;
  qualifier?: string;
  kind: "read" | "type" | "call" | "jsx";
  ownerId?: string;
  targetId?: string;
  line: number;
  column: number;
  endLine: number;
  endColumn: number;
  confidence: ConfidenceLevel;
  method: string;
  explanation: string;
}
