import { useVectorPreview } from "./useVectorPreview";
import { useMemo } from "react";
import type { FileNode, LayoutMode, RelationshipEdge } from "@/core/contracts/types";
import { describeFailure } from "@/core/diagnostics/operationError";
import type { Presentation } from "@/core/export/presentation";
import { generateStandaloneSvg } from "@/core/export/svg";
export function useDiagram(
  name: string,
  files: FileNode[],
  edges: RelationshipEdge[],
  layout: LayoutMode,
  p: Presentation,
) {
  const result = useMemo(() => {
    try {
      return { text: generateStandaloneSvg(name, files, edges, layout, p), error: "" };
    } catch (err) {
      return { error: describeFailure(err), text: "" };
    }
  }, [name, files, edges, layout, p]);
  return useVectorPreview(result);
}
