import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import type { ProjectGraph } from "@/core/contracts/types";
import { Button } from "@/shared/ui/controls/Button";
import { Checkbox } from "@/shared/ui/controls/Checkbox";
import { useMemo, useState } from "react";
import { redactedReport } from "@/core/export/redacted";
import { triggerBrowserDownload } from "@/core/export/download";
export function RedactedReport({ graph }: { graph: ProjectGraph }) {
  const [aliases, toggle] = useState(false);
  const [notice, say] = useState("");
  const text = useMemo(() => redactedReport(graph, aliases), [graph, aliases]);
  return (
    <Disclosure className="rg-box">
      <summary className="cursor-pointer font-semibold py-2">Redacted report</summary>
      <div className="rg-trace">
        <p>
          Share counts without paths, names, source or notes. This report cannot restore a
          workspace. Counts and connection patterns can identify a project. Anonymity and complete
          secret removal are not guaranteed.
        </p>
        <label>
          <Checkbox
            checked={aliases}
            onChange={(e) => {
              toggle(e.target.checked);
              say("");
            }}
          />
          Include connections with aliases for this report only
        </label>
        <strong>Exact download preview</strong>
        <pre tabIndex={0} aria-label="Redacted JSON preview">
          {text}
        </pre>
        <Button
          onClick={() => {
            try {
              triggerBrowserDownload("analysis-totals.json", text, "application/json");
              say("Report download requested.");
            } catch {
              say("Unable to prepare this download. Try totals only.");
            }
          }}
        >
          Download redacted report
        </Button>
        <span role="status">{notice}</span>
      </div>
    </Disclosure>
  );
}
