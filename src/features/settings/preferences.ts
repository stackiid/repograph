import { readPanes, type Panes } from "./panes";
import { readAppearance, type Appearance } from "./appearance";
import { record } from "@/core/contracts/guards";
import { validSettings, type AnalysisSettings } from "@/core/security/exclusions";
import { DEFAULT_ANALYSIS_OPTIONS, type LayoutMode } from "@/core/contracts/types";
import { PREFERENCES_STORAGE_KEY } from "@/core/persistence/indexedDbStore";
import type { MotionPreference } from "@/shared/hooks/useMotion";

import { readDisplay, readGuide, type Display } from "./display";
import type { GuideStep } from "../onboarding/FirstUse";
export interface PersistedPreferences {
  zipLimitVersion?: 1;
  panes?: Panes;
  display: Display;
  guide: GuideStep;
  appearance: Appearance;
  theme: "dark" | "light";
  motionPref: MotionPreference;
  defaultLayout: LayoutMode;
  localOnlyMode: boolean;
  options: AnalysisSettings;
}

export function loadPreferences(): PersistedPreferences & { warning?: string } {
  let warning: string | undefined;
  try {
    const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (!record(parsed)) throw new Error("Invalid preferences");
      const options = record(parsed.options)
        ? { ...DEFAULT_ANALYSIS_OPTIONS, ...parsed.options }
        : DEFAULT_ANALYSIS_OPTIONS;
      // Earlier versions automatically saved the historical 60 MiB default.
      // Preserve other preferences, including deliberate decimal MB limits.
      if (parsed.zipLimitVersion !== 1 && options.maxArchiveBytes === 60 * 1024 ** 2)
        options.maxArchiveBytes = DEFAULT_ANALYSIS_OPTIONS.maxArchiveBytes;
      const valid = validSettings(options);
      if (!valid) warning = "Saved analysis limits were invalid. Defaults restored.";

      return {
        appearance: readAppearance(parsed.appearance),
        panes: readPanes(parsed.panes),
        display: readDisplay(parsed.display, parsed.theme),
        guide: readGuide(parsed.guide),
        theme: parsed.theme === "light" ? "light" : "dark",
        motionPref:
          parsed.motionPref === "reduced" || parsed.motionPref === "full"
            ? parsed.motionPref
            : "system",
        defaultLayout:
          parsed.defaultLayout === "tree" ||
          parsed.defaultLayout === "circular" ||
          parsed.defaultLayout === "directory" ||
          parsed.defaultLayout === "radial"
            ? parsed.defaultLayout
            : "hierarchical",
        localOnlyMode: Boolean(parsed.localOnlyMode),
        options: valid
          ? {
              ...options,
              maxArchiveBytes: Math.min(
                DEFAULT_ANALYSIS_OPTIONS.maxArchiveBytes,
                options.maxArchiveBytes,
              ),
              maxFileCount: Math.min(10000, options.maxFileCount),
            }
          : DEFAULT_ANALYSIS_OPTIONS,
        warning,
      };
    }
  } catch {
    warning = "Preferences could not be read. Local-only mode is enabled for safety.";
  }
  return {
    appearance: readAppearance(null),
    display: readDisplay(null),
    guide: 0,
    theme: "dark",
    motionPref: "system",
    defaultLayout: "hierarchical",
    localOnlyMode: Boolean(warning),
    warning,
    options: DEFAULT_ANALYSIS_OPTIONS,
  };
}
