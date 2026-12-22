import { Form } from "@/shared/ui/controls/Form";
import { Button } from "@/shared/ui/controls/Button";
import { Input } from "@/shared/ui/controls/Input";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCodeBranch, faLock } from "@fortawesome/free-solid-svg-icons";
import { PUBLIC_FILE_LIMIT } from "@/core/archive/githubFetcher";
type Props = {
  url: string;
  setUrl: (v: string) => void;
  busy: boolean;
  local: boolean;
  submit: () => void;
  zip: () => void;
};
export function GitHubImportForm({ url, setUrl, busy, local, submit, zip }: Props) {
  return (
    <Form
      className="remote-panel"
      onSubmit={(e) => {
        e.preventDefault();
        if (!local && !busy) submit();
      }}
    >
      <h2>
        <FontAwesomeIcon icon={local ? faLock : faCodeBranch} /> Public GitHub
      </h2>
      <label htmlFor="github-repo-url">Repository URL or owner/repository</label>
      <Input
        id="github-repo-url"
        type="text"
        value={url}
        required
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="none"
        disabled={local || busy}
        aria-describedby="what-leaves"
        placeholder="https://github.com/owner/repository"
        onChange={(e) => setUrl(e.currentTarget.value)}
      />
      <p id="what-leaves">
        {local ? (
          "Strict Local-Only Mode is on. Public requests are disabled. Use a ZIP or change Limits and privacy."
        ) : (
          <>
            Choosing Analyze Public Repo sends the owner, repository, branch and public file paths
            to GitHub for metadata, the file tree and raw files. No tokens or local files are sent.
            Up to {PUBLIC_FILE_LIMIT} files.
          </>
        )}
      </p>
      <Button variant="primary" type="submit" disabled={local || busy}>
        Analyze Public Repo <FontAwesomeIcon icon={faArrowRight} />
      </Button>
      <Button variant="quiet" disabled={busy} onClick={zip}>
        Use a local ZIP instead
      </Button>
    </Form>
  );
}
