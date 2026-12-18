import { useEffect, useRef, useState } from "react";
import type { ViewState } from "@/core/persistence/views/schema";
import type { Editor } from "./ViewEditor";
import type { useViewBook } from "./useViewBook";

export function useRecovery(
  saved: boolean,
  state: ViewState,
  form: Editor,
  write: ReturnType<typeof useViewBook>,
) {
  const [active, setActive] = useState(false);
  const [pending, setPending] = useState(false);
  const latest = useRef(write);
  useEffect(() => {
    latest.current = write;
  });
  useEffect(() => {
    if (!saved) setActive(false);
  }, [saved]);
  useEffect(() => {
    if (!saved || !active) return;
    let stopped = false;
    setPending(true);
    const capture = async () => {
      if (latest.current.busy) {
        timer = window.setTimeout(capture, 300);
        return;
      }
      const draft = {
        ...state,
        name: form.name.trim() || "Recovered view",
        notes: form.notes,
        tags: [
          ...new Set(
            form.tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean),
          ),
        ],
        updatedAt: new Date().toISOString(),
      };
      const ok = await latest.current.commit({ kind: "recover", draft }, "Recovery draft saved.");
      if (stopped) return;
      setPending(false);
      if (!ok) setActive(false);
    };
    let timer = window.setTimeout(capture, 750);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [active, saved, state, form]);
  return { active, setActive, pending: saved && active && pending };
}
