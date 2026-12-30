import { Checkbox } from "@/shared/ui/controls/Checkbox";
import { TextArea } from "@/shared/ui/controls/TextArea";
import { Notification } from "@/shared/ui/feedback/Notification";
import { useState } from "react";
import { validExclusions, type AnalysisSettings } from "@/core/security/exclusions";
export function ScannerSettings({
  options,
  change,
}: {
  options: AnalysisSettings;
  change: (next: AnalysisSettings) => void;
}) {
  const [raw, setRaw] = useState((options.scanExclusions ?? []).join("\n"));
  const values = (s: string) => [
    ...new Set(
      s
        .split(/\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean),
    ),
  ];
  const invalid = !validExclusions(values(raw));
  return (
    <section className="ws-ui ws-stack" aria-label="Local pattern scanner">
      <label className="ws-inline">
        <Checkbox
          type="checkbox"
          checked={options.scanSecretPatterns}
          onChange={(e) => change({ ...options, scanSecretPatterns: e.target.checked })}
        />
        Scan source locally for potential credential patterns
      </label>
      <p>
        Applies to the next analysis. Disabling findings or excluding a file keeps protective
        display masking on. Test strings can match. Unsupported formats and excluded files can hide
        credentials. Review the original files before sharing. Saving or including source keeps the
        original text.
      </p>
      <label>
        Scanner exclusions
        <TextArea
          rows={2}
          spellCheck={false}
          className="w-full"
          placeholder="fixtures/&#10;src/example.ts"
          disabled={!options.scanSecretPatterns}
          aria-invalid={invalid}
          aria-describedby="exclude-help"
          value={raw}
          onChange={(e) => {
            const text = e.target.value;
            setRaw(text);
            const paths = values(text);
            if (validExclusions(paths)) change({ ...options, scanExclusions: paths });
          }}
        />
      </label>
      <p id="exclude-help">
        One project-relative file or folder ending in / per line. Up to 64 paths, 256 characters
        each. These local preferences apply across projects. Excluded files stay in the graph.
      </p>
      {invalid && (
        <Notification as="p" role="alert">
          Invalid exclusions. The previous valid list remains active. Use relative paths without
          wildcards or parent segments.
        </Notification>
      )}
    </section>
  );
}
