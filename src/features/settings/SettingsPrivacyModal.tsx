import { OfflineSettings } from "../offline/OfflineSettings";
import type { useCatalog } from "../workspaces/useCatalog";
import { StorageManager } from "../workspaces/storage/StorageManager";
import { useDialogFocus } from "@/shared/hooks/useDialogFocus";
import { describeFailure } from "@/core/diagnostics/operationError";
import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLock, faSliders, faTimes, faTrashAlt } from "@fortawesome/free-solid-svg-icons";
import type { AnalysisOptions } from "../../core/contracts/types";

import type { MotionPreference } from "../../shared/hooks/useMotion";

interface SettingsPrivacyModalProps {
  open: boolean;
  onClose: () => void;
  options: AnalysisOptions;
  onChangeOptions: (next: AnalysisOptions) => void;
  motionPref: MotionPreference;
  onChangeMotionPref: (pref: MotionPreference) => void;
  localOnlyMode: boolean;
  onChangeLocalOnlyMode: (val: boolean) => void;
  catalog: ReturnType<typeof useCatalog>;
  onClearAllLocalData: () => Promise<void>;
}

export const SettingsPrivacyModal: React.FC<SettingsPrivacyModalProps> = ({
  open,
  onClose,
  options,
  onChangeOptions,
  motionPref,
  onChangeMotionPref,
  localOnlyMode,
  onChangeLocalOnlyMode,
  catalog,
  onClearAllLocalData,
}) => {
  const dialogRef = useDialogFocus(open, onClose);
  const [ignoreInput, setIgnoreInput] = useState(options.ignoredDirectories.join(", "));
  const [clearError, setClearError] = useState("");
  const [clearedNotice, setClearedNotice] = useState(false);

  useEffect(() => {
    setIgnoreInput(options.ignoredDirectories.join(", "));
  }, [options.ignoredDirectories, open]);

  if (!open) return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Settings, safety limits, and local privacy controls"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[88vh] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-[var(--border-default)] bg-[var(--bg-raised)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FontAwesomeIcon icon={faSliders} className="text-[var(--accent-primary)] text-xs" />
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Analysis Limits, Motion & Privacy Transparency
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings modal"
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 cursor-pointer"
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* Privacy & Network Inventory */}
          <section className="rounded-lg border border-[var(--status-success)]/35 bg-[var(--status-success-soft)] p-3.5 space-y-2">
            <div className="font-semibold text-[var(--text-primary)] flex items-center gap-2">
              <FontAwesomeIcon icon={faLock} className="text-[var(--status-success)]" />
              Zero-Server Privacy Guarantee
            </div>
            <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
              Archive extraction, AST parsing, dependency resolution, and layout run 100% inside
              this browser tab. Zero telemetry or analytics exist. Outbound requests occur only when
              explicitly importing a public GitHub repository.
            </p>
            <label className="flex items-center gap-2 pt-1 font-medium text-[var(--text-primary)] cursor-pointer">
              <input
                type="checkbox"
                checked={localOnlyMode}
                onChange={(e) => onChangeLocalOnlyMode(e.target.checked)}
              />
              <span>Strict Local-Only Mode (blocks all optional public GitHub API downloads)</span>
            </label>
          </section>

          {/* Exclusion Rules */}
          <section className="space-y-2">
            <label
              htmlFor="ignored-dirs-input"
              className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
            >
              Excluded Directories (comma-separated)
            </label>
            <textarea
              id="ignored-dirs-input"
              rows={2}
              value={ignoreInput}
              onChange={(e) => setIgnoreInput(e.target.value)}
              onBlur={() => {
                const parsed = ignoreInput
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean);
                onChangeOptions({ ...options, ignoredDirectories: parsed });
              }}
              className="w-full p-2.5 rounded-md font-mono text-xs bg-[var(--bg-canvas)] border border-[var(--border-default)] text-[var(--text-primary)]"
            />
          </section>

          {/* Resource Bounds */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="max-archive-mb"
                className="block font-mono text-[11px] text-[var(--text-secondary)] mb-1"
              >
                Max Archive Size (MiB)
              </label>
              <input
                id="max-archive-mb"
                type="number"
                min={5}
                max={128}
                defaultValue={Math.round(options.maxArchiveBytes / 1048576)}
                onBlur={(event) => {
                  const value = Math.min(
                    128,
                    Math.max(5, Math.round(event.currentTarget.valueAsNumber) || 60),
                  );
                  event.currentTarget.value = String(value);
                  onChangeOptions({ ...options, maxArchiveBytes: value * 1048576 });
                }}
                className="w-full px-2.5 py-1.5 rounded-md font-mono bg-[var(--bg-canvas)] border border-[var(--border-default)] text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="max-files-limit"
                className="block font-mono text-[11px] text-[var(--text-secondary)] mb-1"
              >
                Max Analyzed Files
              </label>
              <input
                id="max-files-limit"
                type="number"
                min={100}
                max={10000}
                step={1}
                defaultValue={Math.round(options.maxFileCount / 1)}
                onBlur={(event) => {
                  const value = Math.min(
                    10000,
                    Math.max(100, Math.round(event.currentTarget.valueAsNumber) || 2500),
                  );
                  event.currentTarget.value = String(value);
                  onChangeOptions({ ...options, maxFileCount: value * 1 });
                }}
                className="w-full px-2.5 py-1.5 rounded-md font-mono bg-[var(--bg-canvas)] border border-[var(--border-default)] text-[var(--text-primary)]"
              />
            </div>
          </section>

          <p className="text-xs text-[var(--text-secondary)]">
            ZIP limits apply on the next import. Up to 20,000 entries,{" "}
            {options.maxDecompressedBytes / 1048576} MiB expanded and{" "}
            {options.maxSingleFileBytes / 1048576} MiB per text file. Larger files retain metadata
            only. JSON snapshots are limited to 64 MiB.
          </p>
          {/* Toggles & Motion */}
          <section className="space-y-2.5 pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={options.includeSymbolEdges}
                onChange={(e) =>
                  onChangeOptions({ ...options, includeSymbolEdges: e.target.checked })
                }
              />
              <span className="text-[var(--text-primary)]">
                Index symbol references, calls, data flow and JSX or hook links
              </span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={options.scanSecretPatterns}
                onChange={(e) =>
                  onChangeOptions({ ...options, scanSecretPatterns: e.target.checked })
                }
              />
              <span className="text-[var(--text-primary)]">
                Scan source locally for potential credential patterns (masked preview only)
              </span>
            </label>

            <div className="flex items-center justify-between pt-2">
              <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                Interface Motion Preference
              </span>
              <select
                aria-label="Motion preference"
                value={motionPref}
                onChange={(e) => onChangeMotionPref(e.target.value as MotionPreference)}
                className="px-2.5 py-1 rounded font-mono bg-[var(--bg-canvas)] border border-[var(--border-default)] text-[var(--text-primary)]"
              >
                <option value="system">Respect OS Reduced Motion</option>
                <option value="full">Standard UI Motion</option>
                <option value="reduced">Minimal / No Animation</option>
              </select>
            </div>
          </section>

          {/* Keyboard Shortcuts Reference */}
          <section className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-raised)]/40 p-3 space-y-1.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              Keyboard Shortcuts
            </div>
            <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px] text-[var(--text-secondary)]">
              <div>
                <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                  Ctrl/Cmd + K
                </kbd>{" "}
                Command Palette
              </div>
              <div>
                <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                  Esc
                </kbd>{" "}
                Close Overlay / Clear
              </div>
            </div>
          </section>

          <StorageManager catalog={catalog} />
          <OfflineSettings />
          {clearError && <p role="alert">{clearError}</p>}
          {/* Local Storage & Clear All Data */}
          <section className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-[var(--text-primary)]">Remove workspace data</div>
              <p className="text-[11px] text-[var(--text-muted)]">
                Clears projects, views, drafts and preferences. The open project stays in memory.
                Manage offline launch separately.
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                if (
                  !window.confirm(
                    "Clear all saved RepoGraph workspaces, views, drafts and preferences from this browser?",
                  )
                )
                  return;
                setClearError("");
                try {
                  await onClearAllLocalData();
                } catch (err) {
                  setClearError(describeFailure(err));
                  return;
                }
                setClearedNotice(true);
                setTimeout(() => setClearedNotice(false), 2200);
              }}
              className="px-3 py-1.5 rounded-md font-medium bg-[var(--status-error-soft)] hover:bg-[var(--status-error)]/25 border border-[var(--status-error)]/45 text-[var(--status-error)] flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <FontAwesomeIcon icon={faTrashAlt} />
              <span>{clearedNotice ? "Cleared!" : "Clear Local Data"}</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};
