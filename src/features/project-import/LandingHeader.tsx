import { Button } from "@/shared/ui/controls/Button";
import { IconButton } from "@/shared/ui/controls/IconButton";
import { Link } from "@/shared/ui/controls/Link";
import { Wordmark } from "@/shared/brand/Wordmark";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { coverageURL } from "@/shared/brand/coverageURL";
import { faBookOpen, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { actions } from "@/shared/brand/actions";
import { REPOGRAPH_GITHUB_REPO_URL } from "@/core/contracts/types";
type Props = {
  theme: "dark" | "light";
  localOnlyMode: boolean;
  onOpenSettings: () => void;
  onToggleTheme: () => void;
  commands: () => void;
  shortcut: boolean;
};
export function LandingHeader({
  theme,
  localOnlyMode,
  onOpenSettings,
  onToggleTheme,
  commands,
  shortcut,
}: Props) {
  return (
    <header className="import-head">
      <div>
        {import.meta.env.MODE === "private" ? (
          <span className="rg-home-link">
            <Wordmark /> · Private
          </span>
        ) : (
          <Link
            className="rg-home-link"
            aria-label="RepoGraph home"
            href={location.protocol === "file:" ? "../index.html" : "../"}
          >
            <Wordmark />
            <span className="import-home-label">Home</span>
          </Link>
        )}
        <nav aria-label="Import tools">
          {import.meta.env.MODE !== "private" && (
            <Link
              className="head-action"
              href={coverageURL()}
              target="_blank"
              title="Language and framework coverage (new tab)"
              aria-label="Coverage"
            >
              <FontAwesomeIcon icon={faBookOpen} />
              <span>Coverage</span>
            </Link>
          )}
          <Button
            className="head-action"
            onClick={onOpenSettings}
            aria-label="Limits and privacy"
            title="Limits and privacy"
          >
            <FontAwesomeIcon icon={actions.settings} />
            <span>Limits and privacy</span>
          </Button>
          <Button
            className="head-action"
            aria-label="Open command palette"
            title="Open command palette"
            aria-keyshortcuts={shortcut ? "Control+k Meta+k" : undefined}
            onClick={commands}
          >
            <FontAwesomeIcon icon={faMagnifyingGlass} />
            <span>Commands</span>
            {shortcut && <kbd>Ctrl K</kbd>}
          </Button>
          {import.meta.env.MODE !== "private" && !localOnlyMode && (
            <Link
              aria-label="RepoGraph on GitHub"
              href={REPOGRAPH_GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FontAwesomeIcon icon={actions.repository} />
              <span>GitHub</span>
            </Link>
          )}
          <IconButton
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            onClick={onToggleTheme}
          >
            <FontAwesomeIcon icon={theme === "dark" ? actions.light : actions.dark} />
          </IconButton>
        </nav>
      </div>
    </header>
  );
}
