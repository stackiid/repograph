import type { FileNode } from "@/core/contracts/types";
export function FrameworkFindings({
  file,
  available,
  onOpen,
}: {
  file: FileNode;
  available: boolean;
  onOpen: (file: string, line: number) => void;
}) {
  const items = file.frameworks;
  if (!items?.length) return null;
  return (
    <details className="p-3 text-xs break-words">
      <summary className="cursor-pointer font-semibold">
        Framework evidence ({items.length})
      </summary>
      {!available && <p>Reimport the ZIP to open source.</p>}
      {items.map((f, i) => (
        <div key={i} className="mt-3 space-y-1">
          <button
            type="button"
            disabled={!available}
            className="text-left underline text-[var(--accent-primary)] disabled:no-underline"
            onClick={() => onOpen(file.id, f.line)}
          >
            {f.framework} · {f.role} · {f.label} · L{f.line}:{f.column}
          </button>
          <p>
            {f.confidence} · {f.method}
          </p>
          <p className="text-[var(--text-secondary)]">{f.explanation}</p>
        </div>
      ))}
    </details>
  );
}
