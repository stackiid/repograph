import { Button } from "@/shared/ui/controls/Button";
import { IconButton } from "@/shared/ui/controls/IconButton";
import { Link } from "@/shared/ui/controls/Link";
import { Wordmark } from "@/shared/brand/Wordmark";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { actions } from "@/shared/brand/actions";
import { REPOGRAPH_GITHUB_REPO_URL } from "@/core/contracts/types";

interface LandingHeaderProps {
  localOnlyMode: boolean;
  onOpenSettings: () => void;
  onToggleTheme: () => void;
  theme: "dark" | "light";
}

export function LandingHeader({
  localOnlyMode,
  onOpenSettings,
  onToggleTheme,
  theme,
}: LandingHeaderProps) {
  return (
    <header className="h-14 border-b border-[var(--border-default)] bg-[var(--bg-surface)] px-3 sm:px-8 flex items-center justify-between gap-2">
      <Link
        className="rg-home-link"
        aria-label="RepoGraph home"
        href={location.protocol === "file:" ? "../index.html" : "../"}
      >
        <Wordmark />
      </Link>
      <nav aria-label="Primary actions" className="flex items-center gap-2">
        <span
          className="hidden md:inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded border border-[var(--status-success)]/35 bg-[var(--status-success-soft)] text-[var(--status-success)]"
          data-hint="Local ZIP analysis stays on this device"
        >
          <FontAwesomeIcon icon={actions.privacy} className="text-[10px]" />
          {localOnlyMode ? "Strict Local-Only" : "Browser-Local Analysis"}
        </span>

        <Button
          type="button"
          onClick={onOpenSettings}
          aria-label="Limits and privacy"
          className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <FontAwesomeIcon icon={actions.settings} />
          <span className="hidden sm:inline">Limits & Privacy</span>
        </Button>

        <IconButton
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          className="w-8 h-8 rounded-md bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center justify-center cursor-pointer"
        >
          <FontAwesomeIcon icon={theme === "dark" ? actions.light : actions.dark} />
        </IconButton>

        {!localOnlyMode && (
          <Link
            aria-label="RepoGraph on GitHub"
            href={REPOGRAPH_GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-1.5"
          >
            <FontAwesomeIcon icon={actions.repository} />
            <span className="hidden sm:inline">GitHub</span>
          </Link>
        )}
      </nav>
    </header>
  );
}
