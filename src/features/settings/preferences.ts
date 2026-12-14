import { record } from "@/core/contracts/guards";
import { validOptions } from "@/core/contracts/validateGraph";
import {
  DEFAULT_ANALYSIS_OPTIONS,
  type AnalysisOptions,
  type LayoutMode,
} from "@/core/contracts/types";
import { PREFERENCES_STORAGE_KEY } from "@/core/persistence/indexedDbStore";
import type { MotionPreference } from "@/shared/hooks/useMotion";

export interface PersistedPreferences {
  theme: "dark" | "light";
  motionPref: MotionPreference;
  defaultLayout: LayoutMode;
  localOnlyMode: boolean;
  options: AnalysisOptions;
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
      const valid = validOptions(options);
      if (!valid) warning = "Saved analysis limits were invalid. Defaults restored.";

      return {
        theme: parsed.theme === "light" ? "light" : "dark",
        motionPref:
          parsed.motionPref === "reduced" || parsed.motionPref === "full"
            ? parsed.motionPref
            : "system",
        defaultLayout:
          parsed.defaultLayout === "directory" || parsed.defaultLayout === "radial"
            ? parsed.defaultLayout
            : "hierarchical",
        localOnlyMode: Boolean(parsed.localOnlyMode),
        options: valid
          ? {
              ...options,
              maxArchiveBytes: Math.min(128 * 1024 * 1024, options.maxArchiveBytes),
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
    theme: "dark",
    motionPref: "system",
    defaultLayout: "hierarchical",
    localOnlyMode: Boolean(warning),
    warning,
    options: DEFAULT_ANALYSIS_OPTIONS,
  };
}
