import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { Button } from "@/shared/ui/controls/Button";
import { useState } from "react";
import type { FileNode } from "@/core/contracts/types";
export function SourceOutline({
  file,
  jump,
  count,
}: {
  file: FileNode;
  jump: (line: number) => void;
  count: number;
}) {
  const [limit, more] = useState(50);
  return (
    <Disclosure>
      <summary>Outline ({file.symbols.length})</summary>
      <div className="source-list">
        {!file.symbols.length && <p>No declarations indexed for this file.</p>}
        {file.symbols.slice(0, limit).map((s) => (
          <Button key={s.id} disabled={s.line > count} onClick={() => jump(s.line)}>
            {s.kind} · {s.name} · L{s.line}
          </Button>
        ))}
        {limit < file.symbols.length && (
          <Button onClick={() => more(limit + 50)}>More symbols</Button>
        )}
      </div>
    </Disclosure>
  );
}
