import { brandMark } from "@/core/contracts/brand";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCodeBranch, faLock, faMoon, faSliders, faSun } from "@fortawesome/free-solid-svg-icons";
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
    <header className="h-14 border-b border-[var(--border-default)] bg-[var(--bg-surface)] px-4 sm:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div
          className="w-8 h-8 rounded-md bg-[var(--accent-primary-soft)] border border-[var(--accent-primary)]/40 flex items-center justify-center text-[var(--accent-primary)]"
          aria-hidden="true"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={brandMark.stroke}
          >
            {brandMark.points.map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r={brandMark.radius} />
            ))}
            <path d={brandMark.links} />
          </svg>
        </div>
        <div className="flex items-baseline gap-2.5">
          <span className="font-semibold tracking-tight text-base text-[var(--text-primary)]">
            RepoGraph
          </span>
          <span className="hidden sm:inline-block font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--bg-raised)] border border-[var(--border-default)] text-[var(--text-secondary)]">
            LOCAL AST ENGINE v1.1
          </span>
        </div>
      </div>

      <nav aria-label="Primary actions" className="flex items-center gap-2">
        <span
          className="hidden md:inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded border border-[var(--status-success)]/35 bg-[var(--status-success-soft)] text-[var(--status-success)]"
          title="Zero source code is sent to any external server"
        >
          <FontAwesomeIcon icon={faLock} className="text-[10px]" />
          {localOnlyMode ? "Strict Local-Only" : "Browser-Local Analysis"}
        </span>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Limits and privacy"
          className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <FontAwesomeIcon icon={faSliders} />
          <span className="hidden sm:inline">Limits & Privacy</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          className="w-8 h-8 rounded-md bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center justify-center cursor-pointer"
        >
          <FontAwesomeIcon icon={theme === "dark" ? faSun : faMoon} />
        </button>

        {!localOnlyMode && (
          <a
            aria-label="RepoGraph on GitHub"
            href={REPOGRAPH_GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-1.5"
          >
            <FontAwesomeIcon icon={faCodeBranch} />
            <span className="hidden sm:inline">GitHub</span>
          </a>
        )}
      </nav>
    </header>
  );
}
