import { rejectDuplicateKeys } from "../contracts/jsonKeys";
import { MAX_SNAPSHOT_BYTES } from "../contracts/validateGraph";
import { OperationError } from "../diagnostics/operationError";
import { boundedText } from "./limits";
// Check depth before JSON.parse. Braces inside escaped strings do not count.
function preflight(raw: string) {
  let depth = 0,
    inString = false;
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (inString && c === "\\") {
      i++;
      continue;
    }
    if (c === '"') inString = !inString;
    if (inString) continue;
    if ((c === "[" || c === "{") && ++depth > 64)
      throw new Error("Snapshot JSON nesting exceeds 64 levels.");
    if (c === "]" || c === "}") depth--;
  }
}
export function parseSnapshotObject(raw: string): unknown {
  if (raw.length > MAX_SNAPSHOT_BYTES || new Blob([raw]).size > MAX_SNAPSHOT_BYTES)
    throw new OperationError("snapshot", "Snapshot exceeds 64 MiB.", "Import a smaller export.");
  preflight(raw);
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new OperationError(
      "snapshot",
      "Invalid JSON snapshot.",
      "Choose a RepoGraph snapshot file.",
    );
  }
  rejectDuplicateKeys(raw);
  return value;
}
export function encodeSnapshot(value: unknown) {
  // Abort during traversal if the minimum encoded size is already over budget.
  let units = 0;
  const raw = JSON.stringify(value, (key, item: unknown) => {
    units += key.length + (typeof item === "string" ? item.length : 1);
    if (units > MAX_SNAPSHOT_BYTES)
      throw new Error("Snapshot exceeds 64 MiB. Omit source or import a smaller project.");
    return item;
  });
  return boundedText(raw, MAX_SNAPSHOT_BYTES, "Snapshot");
}
