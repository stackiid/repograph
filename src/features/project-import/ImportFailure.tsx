import { Notification } from "@/shared/ui/feedback/Notification";
import { IconButton } from "@/shared/ui/controls/IconButton";
import { Link } from "@/shared/ui/controls/Link";
import { Button } from "@/shared/ui/controls/Button";
import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faDownload,
  faExclamationTriangle,
  faFileArchive,
  faTimes,
} from "@fortawesome/free-solid-svg-icons";
import type { GitHubFetchFailureInfo } from "@/core/archive/githubFetcher";

interface ImportFailureProps {
  retry?: () => void;
  githubFailure: GitHubFetchFailureInfo | null;
  errorMessage: string | null;
  onClearError: () => void;
  zipInputRef: React.RefObject<HTMLInputElement | null>;
}

export function ImportFailure({
  retry,
  githubFailure,
  errorMessage,
  onClearError,
  zipInputRef,
}: ImportFailureProps) {
  return (
    <Notification
      as="div"
      role="alert"
      className="rounded-lg border border-[var(--status-error)]/45 bg-[var(--status-error-soft)] p-4 space-y-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <FontAwesomeIcon
            icon={faExclamationTriangle}
            className="text-[var(--status-error)] mt-0.5 text-sm"
          />
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              {githubFailure ? githubFailure.title : "Workspace notice"}
            </h2>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {githubFailure ? githubFailure.detail : errorMessage}
            </p>
          </div>
        </div>
        <IconButton
          type="button"
          onClick={onClearError}
          aria-label="Dismiss error alert"
          className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1 cursor-pointer"
        >
          <FontAwesomeIcon icon={faTimes} />
        </IconButton>
      </div>

      {import.meta.env.MODE !== "private" && githubFailure && (
        <div className="pt-1 flex flex-wrap items-center gap-2.5">
          <Link
            href={githubFailure.directZipDownloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium bg-[var(--accent-primary)] text-[var(--on-accent)] hover:bg-[var(--accent-primary-hover)] transition-colors"
          >
            <FontAwesomeIcon icon={faDownload} />
            Download ZIP from GitHub
          </Link>
          <Button
            type="button"
            onClick={() => zipInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-raised)] border border-[var(--border-strong)] text-[var(--text-primary)] cursor-pointer"
          >
            <FontAwesomeIcon icon={faFileArchive} />
            Choose downloaded ZIP
          </Button>
        </div>
      )}
      {retry && <Button onClick={retry}>Try again</Button>}
    </Notification>
  );
}
