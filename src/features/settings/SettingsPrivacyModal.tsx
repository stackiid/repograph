import { SessionPrivacy } from "../privacy/SessionPrivacy";
import { Dialog } from "@/shared/ui/overlays/Dialog";
import { IconButton } from "@/shared/ui/controls/IconButton";
import { ScrollArea } from "@/shared/ui/layout/ScrollArea";
import { TextArea } from "@/shared/ui/controls/TextArea";
import { NumberField } from "@/shared/ui/controls/NumberField";
import { Checkbox } from "@/shared/ui/controls/Checkbox";
import { Select, Choice } from "@/shared/ui/controls/Select";
import { Notification } from "@/shared/ui/feedback/Notification";
import { Button } from "@/shared/ui/controls/Button";
import { useConfirmation } from "@/shared/ui/overlays/Confirmation";
import { NetworkSettings } from "../privacy/NetworkSettings";
import { ReportReview } from "../diagnostics/ReportReview";
import { OfflineSettings } from "../offline/OfflineSettings";
import type { useCatalog } from "../workspaces/useCatalog";
import { StorageManager } from "../workspaces/storage/StorageManager";
import { useDialogFocus } from "@/shared/hooks/useDialogFocus";
import { describeFailure } from "@/core/diagnostics/operationError";
import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSliders, faTimes, faTrashAlt } from "@fortawesome/free-solid-svg-icons";
import { ScannerSettings } from "../privacy/ScannerSettings";
import type { AnalysisSettings as AnalysisOptions } from "@/core/security/exclusions";

import type { MotionPreference } from "../../shared/hooks/useMotion";

import { Personalization, type Controls } from "./Personalization";
interface SettingsPrivacyModalProps {
  forget?: () => void;
  controls: Controls;
  graph?: import("@/core/contracts/types").ProjectGraph;
  lastFailure?: import("@/core/diagnostics/operationError").OperationStage;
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
  graph,
  forget,
  controls,
  lastFailure,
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
  const { ref: dialogRef, dismiss } = useDialogFocus(open, onClose);
  const ask = useConfirmation();
  const [ignoreInput, setIgnoreInput] = useState(options.ignoredDirectories.join(", "));
  const [clearError, setClearError] = useState("");
  const [clearedNotice, setClearedNotice] = useState(false);

  useEffect(() => {
    setIgnoreInput(options.ignoredDirectories.join(", "));
  }, [options.ignoredDirectories, open]);

  if (!open) return null;

  return (
    <Dialog
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Settings, safety limits, and local privacy controls"
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={dismiss}
    >
      <div
        className="w-full max-w-xl max-h-[88vh] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 border-b border-[var(--border-default)] bg-[var(--bg-raised)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FontAwesomeIcon icon={faSliders} className="text-[var(--accent-primary)] text-xs" />
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Settings and privacy
            </h2>
          </div>
          <IconButton
            type="button"
            onClick={dismiss}
            aria-label="Close settings modal"
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 cursor-pointer"
          >
            <FontAwesomeIcon icon={faTimes} />
          </IconButton>
        </div>

        <ScrollArea className="ui-settings-body flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {import.meta.env.MODE !== "private" && (
            <NetworkSettings strict={localOnlyMode} change={onChangeLocalOnlyMode} />
          )}
          {forget && <SessionPrivacy graph={graph} saved={catalog.items} forget={forget} />}
          {/* Exclusion Rules */}
          <section className="space-y-2">
            <label
              htmlFor="ignored-dirs-input"
              className="block font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]"
            >
              Excluded Directories (comma-separated)
            </label>
            <TextArea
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
                Local ZIP limit (MB, up to 1 GB)
              </label>
              <NumberField
                key={options.maxArchiveBytes}
                id="max-archive-mb"
                type="number"
                min={5}
                max={1000}
                defaultValue={Math.round(options.maxArchiveBytes / 1_000_000)}
                onBlur={(event) => {
                  if (
                    event.currentTarget.valueAsNumber ===
                    Math.round(options.maxArchiveBytes / 1_000_000)
                  )
                    return;
                  const value = Math.min(
                    1000,
                    Math.max(5, Math.round(event.currentTarget.valueAsNumber) || 1000),
                  );
                  event.currentTarget.value = String(value);
                  onChangeOptions({ ...options, maxArchiveBytes: value * 1_000_000 });
                }}
                className="w-full px-2.5 py-1.5 rounded-md font-mono bg-[var(--bg-canvas)] border border-[var(--border-default)] text-[var(--text-primary)]"
              />
              {options.maxArchiveBytes < 1_000_000_000 && (
                <Button
                  onClick={() => onChangeOptions({ ...options, maxArchiveBytes: 1_000_000_000 })}
                >
                  Use 1 GB for local ZIPs
                </Button>
              )}
            </div>

            <div>
              <label
                htmlFor="max-files-limit"
                className="block font-mono text-[11px] text-[var(--text-secondary)] mb-1"
              >
                Max Analyzed Files
              </label>
              <NumberField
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
            {options.maxDecompressedBytes / 1048576} MiB of source, 4 GiB declared and{" "}
            {options.maxSingleFileBytes / 1048576} MiB per text file. Larger files retain metadata
            only. JSON snapshots are limited to 64 MiB.
          </p>
          <h3 className="settings-topic">Analysis and accessibility</h3>
          <section className="space-y-2.5 pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox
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

            <ScannerSettings options={options} change={onChangeOptions} />

            <label className="flex gap-2 items-center">
              <Checkbox
                type="checkbox"
                checked={motionPref === "reduced"}
                onChange={(e) => onChangeMotionPref(e.target.checked ? "reduced" : "system")}
              />
              Reduce motion
            </label>
            <p>
              Stops connection pulses, graph replay and eased dragging. Follow system also respects
              the device setting.
            </p>
            <div className="ui-motion-field">
              <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                Motion preference
              </span>
              <Select
                aria-label="Motion preference"
                value={motionPref}
                onValueChange={(choiceValue) => onChangeMotionPref(choiceValue as MotionPreference)}
                className="px-2.5 py-1 rounded font-mono bg-[var(--bg-canvas)] border border-[var(--border-default)] text-[var(--text-primary)]"
              >
                <Choice value="system">Follow system</Choice>
                <Choice value="full">Standard motion</Choice>
                <Choice value="reduced">Reduced motion</Choice>
              </Select>
            </div>
          </section>

          <h3 className="settings-topic">Workspace preferences</h3>
          <Personalization {...controls} />
          {/* Keyboard Shortcuts Reference */}
          <section className="keyboard-help rounded-lg border border-[var(--border-default)] bg-[var(--bg-raised)]/40 p-3 space-y-1.5">
            <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              Keyboard Shortcuts
            </div>
            <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px] text-[var(--text-secondary)]">
              <div>
                <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                  Ctrl/Cmd + K
                </kbd>{" "}
                Command Palette {controls.display.shortcut ? "" : "(disabled)"}
              </div>
              <div>
                <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                  Esc
                </kbd>{" "}
                Close Overlay / Clear
              </div>
            </div>
          </section>

          <ReportReview graph={graph} lastFailure={lastFailure} />
          <StorageManager catalog={catalog} />
          {import.meta.env.MODE !== "private" && <OfflineSettings strict={localOnlyMode} />}
          {clearError && (
            <Notification as="p" role="alert">
              {clearError}
            </Notification>
          )}
          {/* Local Storage & Clear All Data */}
          <section className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold text-[var(--text-primary)]">Remove workspace data</div>
              <p className="text-[11px] text-[var(--text-muted)]">
                Clears projects, views, drafts, decisions, profiles and preferences. The open
                project stays in memory. Manage offline launch separately.
              </p>
            </div>
            <Button
              type="button"
              onClick={async () => {
                if (
                  !(await ask({
                    title: "Clear local data?",
                    subject: "All RepoGraph projects on this browser",
                    detail:
                      "Saved source, views, drafts, decisions, profiles and preferences will be permanently removed. Your open project and the offline app stay available.",
                    action: "Clear data",
                  }))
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
            </Button>
          </section>
        </ScrollArea>
      </div>
    </Dialog>
  );
};
