import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import type { DataFlow, SymbolReference } from "@/core/contracts/types";
import type { Catalog } from "@/core/symbols/catalog";
import { LocationActions, type Navigation } from "@/features/symbols/LocationActions";

export function CallRow({
  call,
  flows,
  catalog,
  ...nav
}: Navigation & { call: SymbolReference; flows: DataFlow[]; catalog: Catalog }) {
  const caller = call.ownerId ? catalog.byId.get(call.ownerId)?.symbol : undefined;
  const target = call.targetId ? catalog.byId.get(call.targetId) : undefined;
  return (
    <article className="space-y-1.5 p-3 break-words">
      <p className="font-medium">
        {caller
          ? [caller.scope, caller.name].filter(Boolean).join(".")
          : "Module or anonymous scope"}{" "}
        <span className="text-[var(--text-muted)]">calls</span>{" "}
        {[call.qualifier, call.name].filter(Boolean).join(".")}
      </p>
      <LocationActions
        {...nav}
        fileId={call.fileId}
        line={call.line}
        column={call.column}
        label="Call site"
      />
      <p className="font-mono text-[var(--text-secondary)]">
        {call.confidence} · {call.method}
      </p>
      {target && (
        <div className="border-l-2 border-[var(--accent-primary)] pl-2">
          <p>Target · {[target.symbol.scope, target.symbol.name].filter(Boolean).join(".")}</p>
          <LocationActions
            {...nav}
            fileId={target.file.id}
            line={target.symbol.line}
            column={target.symbol.column}
            label="Definition"
          />
        </div>
      )}
      <p className="text-[var(--text-secondary)]">{call.explanation}</p>
      {flows.length > 0 && (
        <Disclosure className="rounded bg-[var(--bg-raised)] p-2">
          <summary className="cursor-pointer">Data flow ({flows.length})</summary>
          {flows.map((flow, i) => (
            <div key={i} className="pt-2">
              <p>
                {flow.kind} {flow.position} · {flow.confidence}
              </p>
              <p className="font-mono py-1">
                {flow.from} to {flow.to}
              </p>
              <p className="text-[var(--text-secondary)]">{flow.explanation}</p>
            </div>
          ))}
        </Disclosure>
      )}
    </article>
  );
}
