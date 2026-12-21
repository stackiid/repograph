import { Form } from "@/shared/ui/controls/Form";
import { Input } from "@/shared/ui/controls/Input";
import { Button } from "@/shared/ui/controls/Button";
import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faGlobe } from "@fortawesome/free-solid-svg-icons";

interface GitHubImportFormProps {
  handleUrlSubmit: (e: React.FormEvent<Element>) => void;
  repoUrl: string;
  setRepoUrl: React.Dispatch<React.SetStateAction<string>>;
  isAnalyzing: boolean;
  localOnlyMode: boolean;
}

export function GitHubImportForm({
  handleUrlSubmit,
  repoUrl,
  setRepoUrl,
  isAnalyzing,
  localOnlyMode,
}: GitHubImportFormProps) {
  return (
    <Form
      onSubmit={handleUrlSubmit}
      className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="github-repo-url"
          className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2"
        >
          <FontAwesomeIcon icon={faGlobe} className="text-[var(--accent-secondary)]" />
          Public GitHub Repository URL
        </label>
        <span className="text-[11px] font-mono text-[var(--text-muted)]">
          No token or server proxy
        </span>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <Input
          spellCheck={false}
          autoComplete="off"
          id="github-repo-url"
          type="text"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          disabled={isAnalyzing || localOnlyMode}
          placeholder={
            localOnlyMode
              ? "Disabled while Strict Local-Only Mode is active"
              : "https://github.com/owner/repository or owner/repository"
          }
          className="flex-1 px-3.5 py-2 rounded-lg text-xs font-mono bg-[var(--bg-canvas)] border border-[var(--border-default)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] disabled:opacity-55"
        />
        <Button
          type="submit"
          disabled={isAnalyzing || !repoUrl.trim() || localOnlyMode}
          className="px-4 py-2 rounded-lg text-xs font-medium bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-strong)] text-[var(--text-primary)] transition-colors flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer shrink-0"
        >
          <span>Analyze Public Repo</span>
          <FontAwesomeIcon icon={faArrowRight} />
        </Button>
      </div>

      <p className="text-[11px] text-[var(--text-muted)] leading-normal">
        GitHub receives the owner, repository, branch and public file paths for metadata, tree and
        file requests. Local files stay in your browser. Use a ZIP for private repositories, rate
        limits or more than 260 public files.
      </p>
    </Form>
  );
}
