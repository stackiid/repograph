import { useState, useEffect } from "react";

export function useVectorPreview(result: { text: string; error: string }) {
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
