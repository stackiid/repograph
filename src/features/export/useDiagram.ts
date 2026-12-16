import { useMemo, useEffect, useState } from "react";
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
  const [resource, setResource] = useState<{ text: string; url: string }>();
  const [ready, loaded] = useState("");
  const [broken, fail] = useState("");
  useEffect(() => {
    if (!result.text) return;
    const url = URL.createObjectURL(new Blob([result.text], { type: "image/svg+xml" }));
    setResource({ text: result.text, url });
    return () => URL.revokeObjectURL(url);
  }, [result.text]);
  const url = resource?.text === result.text ? resource.url : "";
  return {
    ...result,
    url,
    ready: !!url && url === ready,
    onLoad: () => loaded(url),
    onError: () => fail(url),
    error:
      result.error ||
      (url && url === broken
        ? "Preview failed to load. Reset the style or reduce the selection."
        : ""),
  };
}
