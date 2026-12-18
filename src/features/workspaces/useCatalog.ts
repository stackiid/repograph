import { useCallback, useEffect, useRef, useState } from "react";
import { emptyCatalog, loadCatalog, damageMessage } from "@/core/persistence/catalog";
import type { ViewBook } from "@/core/persistence/views/schema";
import { describeFailure } from "@/core/diagnostics/operationError";

export function useCatalog() {
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [data, setData] = useState(emptyCatalog);
  const [problem, warn] = useState("");
  const generation = useRef(0);
  const refresh = useCallback(async () => {
    const n = ++generation.current;
    setStatus("loading");
    warn("");
    try {
      const records = await loadCatalog();
      if (n !== generation.current) return;
      setData(records);
      warn(damageMessage(records.damaged.length));
      setStatus("ready");
    } catch (e) {
      if (n !== generation.current) return;
      setData(emptyCatalog());
      setStatus("error");
      warn(describeFailure(e));
    }
  }, []);
  useEffect(() => {
    void refresh();
    return () => {
      generation.current++;
    };
  }, [refresh]);
  const updateBook = useCallback((id: string, book: ViewBook) => {
    setData((current) => ({ ...current, books: new Map(current.books).set(id, book) }));
  }, []);
  return { ...data, status, problem, warn, refresh, updateBook };
}
