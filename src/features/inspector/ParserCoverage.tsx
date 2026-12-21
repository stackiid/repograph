import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import type { FileNode } from "@/core/contracts/types";
import { adapterFor } from "@/core/parsers/adapterRegistry";
export function ParserCoverage({ file }: { file: FileNode }) {
  const adapter = adapterFor(file.language);
  return (
    <Disclosure className="p-3 text-xs">
      <summary className="cursor-pointer">Analysis scope · {file.analysisStatus}</summary>
      <p className="mt-2">
        {adapter?.displayName ?? "No parser for this language. File metadata is available."}
      </p>
      {adapter && <p>{adapter.limitations}</p>}
    </Disclosure>
  );
}
