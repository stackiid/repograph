import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { Button } from "@/shared/ui/controls/Button";
import { useState } from "react";
import type { Definition } from "@/core/symbols/catalog";
import type { SymbolReference } from "@/core/contracts/types";
import { LocationActions, type Navigation } from "./LocationActions";
export function SymbolRow({
  entry,
  refs,
  ...nav
}: Navigation & { entry: Definition; refs: SymbolReference[] }) {
  const [limit, setLimit] = useState(80);
  const { symbol: s, file } = entry;
  return (
    <Disclosure className="p-3 break-words text-xs">
      <summary className="cursor-pointer">
        <strong className="font-mono">
          {s.scope ? s.scope + "." : ""}
          {s.name}
        </strong>{" "}
        · {s.kind} · {refs.length} refs
        <span className="mt-1 block font-mono text-[var(--text-muted)] break-all">
          {file.path} · L{s.line}
        </span>
      </summary>
      <div className="space-y-2 mt-2">
        <p>
          {s.exported ? "Exported" : "Local"}
          {s.isDefaultExport ? " · default" : ""} · {s.scope || "module"} scope
        </p>
        {s.aliases?.some((a) => a !== s.name) && <p>Export names · {s.aliases.join(", ")}</p>}
        {s.column && s.endColumn && (
          <p>
            Span {s.line}:{s.column} to {s.endLine}:{s.endColumn}
          </p>
        )}
        <LocationActions
          {...nav}
          fileId={file.id}
          line={s.line}
          column={s.column}
          label="Definition"
        />
        <h4 className="font-semibold pt-1">References</h4>
        {!refs.length && <p>No references resolved in this snapshot.</p>}
        {refs.slice(0, limit).map((r) => (
          <div key={r.id} className="space-y-1 pt-1 border-t border-[var(--border-subtle)]">
            <p>
              {r.qualifier ? r.qualifier + "." : ""}
              {r.name} · {r.kind} · {r.confidence}
            </p>
            <LocationActions
              {...nav}
              fileId={r.fileId}
              line={r.line}
              column={r.column}
              label="Reference"
            />
            <p className="text-[var(--text-secondary)]">{r.explanation}</p>
          </div>
        ))}
        {refs.length > limit && (
          <Button className="underline" onClick={() => setLimit(limit + 80)}>
            More references
          </Button>
        )}
      </div>
    </Disclosure>
  );
}
