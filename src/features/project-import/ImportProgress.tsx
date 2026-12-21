import { Notification } from "@/shared/ui/feedback/Notification";
import { Button } from "@/shared/ui/controls/Button";
import { Progress } from "@/shared/ui/feedback/Progress";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import { type AnalysisProgressEvent } from "@/core/contracts/types";

interface ImportProgressProps {
  progress: AnalysisProgressEvent;
  onCancelAnalysis: () => void;
}

export function ImportProgress({ progress, onCancelAnalysis }: ImportProgressProps) {
  return (
    <Notification
      as="div"
      role="status"
      aria-live="polite"
      className="rounded-lg border border-[var(--accent-primary)]/50 bg-[var(--bg-surface)] p-4 space-y-3"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <FontAwesomeIcon icon={faSpinner} spin className="text-[var(--accent-primary)] text-sm" />
          <span className="font-medium text-sm text-[var(--text-primary)]">{progress.message}</span>
        </div>
        <Button
          type="button"
          onClick={onCancelAnalysis}
          className="px-2.5 py-1 rounded text-xs font-mono border border-[var(--border-strong)] bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] text-[var(--text-secondary)] cursor-pointer"
        >
          Cancel
        </Button>
      </div>
      {typeof progress.completed === "number" &&
      typeof progress.total === "number" &&
      progress.total > 0 ? (
        <div className="space-y-1">
          <Progress
            aria-label="Archive entries read"
            value={progress.completed}
            max={progress.total}
          />
          <p className="font-mono text-[11px] text-[var(--text-muted)] text-right">
            {progress.completed} / {progress.total} entries
          </p>
        </div>
      ) : (
        <div className="h-1.5 w-full rounded-full bg-[var(--bg-raised)] overflow-hidden">
          <div className="h-full w-1/3 bg-[var(--accent-primary)] animate-pulse" />
        </div>
      )}
    </Notification>
  );
}
