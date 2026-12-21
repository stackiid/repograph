import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { Button } from "@/shared/ui/controls/Button";
import { useState } from "react";
import type { SymbolReference } from "@/core/contracts/types";
import { LocationActions, type Navigation } from "./LocationActions";
export function UnlinkedReferences({
  refs,
  term,
  ...nav
}: Navigation & { refs: SymbolReference[]; term: string }) {
  const [limit, more] = useState(40);
  const matches = refs.filter((r) =>
    [r.fileId, r.name, r.method, r.qualifier].some((v) =>
      v?.toLowerCase().includes(term.trim().toLowerCase()),
    ),
  );
  if (!matches.length) return null;
  return (
    <Disclosure className="p-3 text-xs">
      <summary className="cursor-pointer">Unresolved and unsupported ({matches.length})</summary>
      <p className="py-2">Only the use site is known. No unique declaration was established.</p>
      {matches.slice(0, limit).map((r) => (
        <div key={r.id} className="py-2 break-all">
          <b>
            {r.name} · {r.method}
          </b>
          <p>{r.explanation}</p>
          <LocationActions
            {...nav}
            fileId={r.fileId}
            line={r.line}
            column={r.column}
            label="Use site"
          />
        </div>
      ))}
      {matches.length > limit && (
        <Button className="underline" onClick={() => more(limit + 40)}>
          More unresolved sites
        </Button>
      )}
    </Disclosure>
  );
}
