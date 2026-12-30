import type { SavedView } from "@/core/persistence/views/schema";
import type {
  AnalysisOptions,
  AnalysisProgressEvent,
  SavedWorkspaceRecord,
} from "@/core/contracts/types";
import type { GitHubFetchFailureInfo } from "@/core/archive/githubFetcher";
import type { MotionPreference } from "@/shared/hooks/useMotion";
import type { GuideStep } from "../onboarding/guideSteps";
export interface LandingScreenProps {
  folder?: import("./folder/useFolders").FolderFlow;
  options: AnalysisOptions;
  resume?: () => void;
  cold: boolean;
  guide: GuideStep;
  changeGuide: (s: GuideStep) => void;
  palette: boolean;
  showPalette: (open: boolean) => void;
  shortcut: boolean;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  motionPref: MotionPreference;
  localOnlyMode: boolean;
  isAnalyzing: boolean;
  progress: AnalysisProgressEvent | null;
  errorMessage: string | null;
  githubFailure: GitHubFetchFailureInfo | null;
  savedWorkspaces: SavedWorkspaceRecord[];
  catalog: ReturnType<typeof import("@/features/workspaces/useCatalog").useCatalog>;
  onClearError: () => void;
  onCancelAnalysis: () => void;
  onUploadZipFile: (file: File) => void;
  onImportSnapshotFile: (file: File) => void;
  onImportGitHubUrl: (url: string) => void;
  onLoadDemo: (demoId: string) => void;
  onDownloadDemoZip: (demoId: string) => void | Promise<void>;
  onOpenSavedWorkspace: (record: SavedWorkspaceRecord, view?: SavedView) => void;
  onDeleteSavedWorkspace: (id: string) => void;
  onOpenSettings: () => void;
}
