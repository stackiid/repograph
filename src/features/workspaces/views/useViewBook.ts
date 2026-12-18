import { useCallback, useState, useRef } from "react";
import type { Change } from "@/core/persistence/views/actions";
import type { ViewBook } from "@/core/persistence/views/schema";
import { writeChange } from "@/core/persistence/views/store";
import { describeFailure } from "@/core/diagnostics/operationError";
export function useViewBook(id: string, book: ViewBook, update: (id: string, v: ViewBook) => void) {
  const [busy, setBusy] = useState(false),
    [error, warn] = useState(""),
    [status, say] = useState("");
  const lock = useRef(false);
  const commit = useCallback(
    async (change: Change, message: string) => {
      if (lock.current) return false;
      lock.current = true;
      setBusy(true);
      warn("");
      say("");
      try {
        const next = await writeChange(id, book.revision, change);
        update(id, next);
        say(message);
        return true;
      } catch (e) {
        warn(describeFailure(e));
        return false;
      } finally {
        lock.current = false;
        setBusy(false);
      }
    },
    [id, book.revision, update],
  );
  return { busy, error, status, commit, warn, say };
}
