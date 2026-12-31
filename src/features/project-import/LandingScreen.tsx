import { OpenFolder } from "./folder/FolderPanel";
import { useRef, useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlay, faLock, faWifi } from "@fortawesome/free-solid-svg-icons";
import { Button } from "@/shared/ui/controls/Button";
import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { useEntrance } from "@/shared/hooks/useMotion";
import { landingCommands } from "../commands/registry";
import { CommandPaletteModal } from "../navigation/CommandPaletteModal";
import { FirstUse } from "../onboarding/FirstUse";
import { DemoPreview } from "../demo/DemoPreview";
import { SavedProjects } from "../workspaces/SavedProjects";
import { ArchivePicker, FileInputs } from "./ArchivePicker";
import { GitHubImportForm } from "./GitHubImportForm";
import { ReturnNotice } from "./ReturnNotice";
import { LandingHeader } from "./LandingHeader";
import { SourceTabs } from "./SourceTabs";
import { ImportProgress } from "./ImportProgress";
import { ImportFailure } from "./ImportFailure";
import { FormatGuide } from "./FormatGuide";
import { preferred, routeFile, type Method } from "./methods";
import type { LandingScreenProps } from "./landingProps";
import "./styles/import.css";

export function LandingScreen(p: LandingScreenProps) {
  const { localOnlyMode, guide, changeGuide, catalog, savedWorkspaces, isAnalyzing: busy } = p;
  const [picked, pick] = useState<Method>();
  const [url, setUrl] = useState("");
  const [last, setLast] = useState<File>();
  const [offline, disconnected] = useState(() => navigator.onLine === false);
  const zip = useRef<HTMLInputElement>(null),
    snap = useRef<HTMLInputElement>(null);
  const root = useEntrance<HTMLDivElement>("landing", p.motionPref);
  const method = picked ?? preferred(savedWorkspaces.length, location.hash);
  useEffect(() => {
    const sync = () => disconnected(navigator.onLine === false);
    const open = () =>
      pick(
        location.hash === "#github" && import.meta.env.MODE !== "private"
          ? "github"
          : location.hash === "#saved"
            ? "saved"
            : undefined,
      );
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    window.addEventListener("hashchange", open);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
      window.removeEventListener("hashchange", open);
    };
  }, []);
  function change(id: Method) {
    if (busy) return;
    if (["#saved", "#github"].includes(location.hash) && "#" + id !== location.hash)
      history.replaceState(null, "", location.pathname);
    pick(id);
    p.onClearError();
    setLast(undefined);
    if (typeof guide === "number" && method !== id) changeGuide(0);
  }
  function choose(file?: File) {
    if (!file || busy) return;
    const type = routeFile(file.name);
    change(type);
    setLast(file);
    if (type === "snapshot") p.onImportSnapshotFile(file);
    else p.onUploadZipFile(file);
  }
  const demo = () => p.onLoadDemo("pulse-commerce-web");
  const submit = () => {
    if (!localOnlyMode && !busy) p.onImportGitHubUrl(url.trim());
  };
  const commands = landingCommands({
    theme: p.onToggleTheme,
    settings: p.onOpenSettings,
    zip: () => {
      change("zip");
      zip.current?.click();
    },
    snapshot: () => {
      change("snapshot");
      snap.current?.click();
    },
    demo: () => {
      change("demo");
      demo();
    },
    github:
      import.meta.env.MODE === "private" || localOnlyMode
        ? undefined
        : () => {
            change("github");
            requestAnimationFrame(() => document.getElementById("github-repo-url")?.focus());
          },
    guide: () => {
      changeGuide(0);
      requestAnimationFrame(() => document.querySelector<HTMLElement>(".method-guide h2")?.focus());
    },
    cancel: busy ? p.onCancelAnalysis : undefined,
  });
  const retry = last
    ? () => choose(last)
    : import.meta.env.MODE !== "private" && method === "github" && !localOnlyMode && url.trim()
      ? submit
      : undefined;
  return (
    <div ref={root} className="import-page">
      <LandingHeader {...p} commands={() => p.showPalette(true)} />
      <CommandPaletteModal
        open={p.palette}
        onClose={() => p.showPalette(false)}
        commands={commands}
      />
      <main className="import-main">
        <div className="import-intro">
          <div>
            <span className="import-kicker">Project import</span>
            <h1>Open a project</h1>
            <p>Choose a source to explore its files and dependencies.</p>
          </div>
          <Button
            className="demo-quick"
            aria-label="Try isolated demo"
            disabled={busy}
            onClick={() => {
              change("demo");
              demo();
            }}
          >
            <FontAwesomeIcon icon={faPlay} />
            Try demo
          </Button>
        </div>
        {p.folder && (
          <div className="start-actions">
            <OpenFolder f={p.folder} busy={busy} />
            <Button
              disabled={busy}
              onClick={() => {
                change("zip");
                zip.current?.click();
              }}
            >
              Open ZIP
            </Button>
            {p.folder.available && p.folder.canList && (
              <Button disabled={busy} onClick={() => p.folder?.pick(false, true)}>
                Select folder files
              </Button>
            )}
          </div>
        )}
        <ReturnNotice resume={busy ? undefined : p.resume} cold={p.cold} />
        {offline && (
          <p className="connection-note" role="status">
            <FontAwesomeIcon icon={faWifi} />
            Offline. Local files, saved projects and demos are still available.
          </p>
        )}
        <div className="import-grid">
          <div className="source-card">
            <FileInputs zip={zip} snap={snap} choose={choose} busy={busy} />
            <SourceTabs
              count={savedWorkspaces.length}
              method={method}
              change={change}
              busy={busy}
            />
            <div id="import-panel" role="tabpanel" aria-labelledby={"pick-" + method}>
              {busy && p.progress ? (
                <ImportProgress progress={p.progress} onCancelAnalysis={p.onCancelAnalysis} />
              ) : (
                <>
                  {(p.errorMessage || p.githubFailure) && (
                    <ImportFailure
                      githubFailure={localOnlyMode ? null : p.githubFailure}
                      errorMessage={p.errorMessage}
                      onClearError={p.onClearError}
                      zipInputRef={zip}
                      retry={retry}
                    />
                  )}
                  <div className="method-body" key={method}>
                    {(method === "zip" || method === "snapshot") && (
                      <ArchivePicker
                        options={p.options}
                        snapshot={method === "snapshot"}
                        open={() => (method === "snapshot" ? snap : zip).current?.click()}
                        choose={choose}
                        busy={busy}
                      />
                    )}
                    {import.meta.env.MODE !== "private" && method === "github" && (
                      <GitHubImportForm
                        busy={busy}
                        local={localOnlyMode}
                        url={url}
                        setUrl={(value) => {
                          setUrl(value);
                          if (p.errorMessage || p.githubFailure) p.onClearError();
                        }}
                        submit={submit}
                        zip={() => change("zip")}
                      />
                    )}
                    {method === "saved" && (
                      <SavedProjects
                        books={catalog.books}
                        status={catalog.status}
                        reload={catalog.refresh}
                        savedWorkspaces={savedWorkspaces}
                        onOpenSavedWorkspace={p.onOpenSavedWorkspace}
                        onDeleteSavedWorkspace={p.onDeleteSavedWorkspace}
                      />
                    )}
                    {method === "demo" && (
                      <DemoPreview busy={busy} load={p.onLoadDemo} download={p.onDownloadDemoZip} />
                    )}
                  </div>
                </>
              )}
            </div>
            <div className="import-foot">
              <FontAwesomeIcon icon={faLock} />
              {localOnlyMode
                ? "Strict Local-Only Mode is on."
                : "Local files stay in this browser. Saving is optional."}
            </div>
          </div>
          <FirstUse step={guide} change={changeGuide} method={method} />
        </div>
        <Disclosure className="import-coverage">
          <summary>Supported languages and analysis limits</summary>
          <FormatGuide />
        </Disclosure>
      </main>
    </div>
  );
}
