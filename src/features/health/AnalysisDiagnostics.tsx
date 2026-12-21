import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { maskText } from "@/core/security/secretScanner";
import type { DiagnosticItem } from "@/core/contracts/types";
export function AnalysisDiagnostics({ items }: { items: DiagnosticItem[] }) {
  return (
    <Disclosure
      className="p-3 text-xs break-words"
      open={items.some((d) => d.severity === "error") || undefined}
    >
      <summary className="cursor-pointer">Analysis diagnostics ({items.length})</summary>
      <ul className="space-y-2 mt-2">
        {items.slice(0, 100).map((d, i) => (
          <li key={d.id + i}>
            <strong>
              {d.severity} · {d.stage}
            </strong>{" "}
            {d.filePath}
            {d.line && `:${d.line}`}
            <p>{maskText(d.message)}</p>
            {d.remediation && <p>{maskText(d.remediation)}</p>}
          </li>
        ))}
      </ul>
      {items.length > 100 && <p>Showing the first 100. The snapshot includes all diagnostics.</p>}
    </Disclosure>
  );
}
