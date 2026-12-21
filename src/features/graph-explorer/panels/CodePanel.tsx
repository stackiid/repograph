import { Button } from "@/shared/ui/controls/Button";
import { useState, type ReactNode } from "react";
import type { Navigation } from "@/features/symbols/LocationActions";
import { CallsPanel } from "@/features/calls/CallsPanel";
import { SymbolPanel } from "@/features/symbols/SymbolPanel";
export function CodePanel({ children, ...nav }: Navigation & { children: ReactNode }) {
  const modes = ["Text", "Symbols", "Calls"] as const;
  const [mode, setMode] = useState<(typeof modes)[number]>("Text");
  return (
    <>
      <div
        role="group"
        aria-label="Code views"
        className="flex p-2 gap-1 border-b border-[var(--border-default)]"
      >
        {modes.map((m) => (
          <Button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            className="flex-1 text-xs rounded px-2 py-1.5 text-[var(--text-secondary)] aria-pressed:bg-[var(--bg-hover)] aria-pressed:font-bold aria-pressed:text-[var(--accent-primary)]"
          >
            {m}
          </Button>
        ))}
      </div>
      {mode === "Symbols" ? (
        <SymbolPanel {...nav} />
      ) : mode === "Calls" ? (
        <CallsPanel {...nav} />
      ) : (
        children
      )}
    </>
  );
}
