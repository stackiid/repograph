import { GraphLoader } from "@/shared/ui/feedback/GraphLoader";
import { Notification } from "@/shared/ui/feedback/Notification";
import { Select, Choice } from "@/shared/ui/controls/Select";
import { Input } from "@/shared/ui/controls/Input";
import { Button } from "@/shared/ui/controls/Button";
import { useConfirmation } from "@/shared/ui/overlays/Confirmation";
import { useRef, useState } from "react";
import {
  freshProfile,
  readProfile,
  importProfile,
  exportProfile,
  profileBytes,
  type Profile,
} from "@/core/profiles/schema";
import { evaluateProfile } from "@/core/profiles/evaluate";
import { loadProfiles, saveProfiles } from "@/core/profiles/storage";
import { triggerBrowserDownload } from "@/core/export/download";
import { Location, Records, type InsightProps } from "../insights/common";
import { ProfileFields } from "./ProfileFields";
import "./profiles.css";
function initial() {
  try {
    return loadProfiles();
  } catch {
    return null;
  }
}
export function ProfilesPanel(nav: InsightProps) {
  const ask = useConfirmation();
  const [shelf, setShelf] = useState(initial),
    [name, select] = useState(""),
    [profile, set] = useState(freshProfile);
  const [notice, say] = useState(""),
    [error, warn] = useState(""),
    [busy, wait] = useState(false);
  const [result, report] = useState<ReturnType<typeof evaluateProfile> | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  function edit(p: Profile) {
    set(p);
    report(null);
    warn("");
    say("");
  }
  function choose(p?: Profile) {
    select(p?.name ?? "");
    edit(p ?? freshProfile());
  }
  function attempt(job: () => void) {
    warn("");
    say("");
    try {
      job();
    } catch (e) {
      warn(e instanceof Error ? e.message : "Could not complete the operation.");
    }
  }
  async function load(file: File) {
    wait(true);
    warn("");
    say("");
    try {
      if (file.size > profileBytes) throw Error("Profile exceeds 16 KiB.");
      const p = importProfile(
        new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer()),
      );
      edit(p);
      select("");
      say("Imported for review. Save to keep this profile.");
    } catch (e) {
      warn(e instanceof Error ? e.message : "Cannot read this profile.");
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <h3>Analysis profiles</h3>
      <p>
        Evaluate the current graph without reparsing. Profiles are private browser presets. Imports
        replace the draft only. Saving does not store project data.
      </p>
      {!shelf && (
        <Notification as="p" role="alert">
          Local profiles unavailable. Run or export a draft, then check browser storage.
        </Notification>
      )}
      <fieldset disabled={busy}>
        <legend>Choose a local profile or create a draft</legend>
        <div className="ins-grid">
          <label>
            Saved profile
            <Select
              value={name}
              onValueChange={(choiceValue) =>
                choose(shelf?.profiles.find((x) => x.name === choiceValue))
              }
            >
              <Choice value="">New profile</Choice>
              {shelf?.profiles.map((x) => <Choice key={x.name}>{x.name}</Choice>)}
            </Select>
          </label>
          <label>
            Import profile JSON
            <Input
              type="file"
              accept=".json"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void load(f);
              }}
            />
          </label>
        </div>
        <ProfileFields value={profile} edit={edit} />
        <div className="ins-actions">
          <Button
            variant="primary"
            className="rg-primary"
            onClick={() =>
              attempt(() => {
                report(evaluateProfile(nav.graph, profile));
                requestAnimationFrame(() => heading.current?.focus());
              })
            }
          >
            Run profile
          </Button>
          <Button
            disabled={!shelf}
            onClick={() =>
              attempt(() => {
                if (!shelf) return;
                const v = readProfile(profile);
                setShelf(saveProfiles(shelf, name, v));
                choose(v);
                say("Profile saved locally.");
              })
            }
          >
            Save profile
          </Button>
          <Button onClick={() => choose()}>New profile</Button>
          <Button
            onClick={() =>
              attempt(() => {
                triggerBrowserDownload(
                  "repograph-profile.json",
                  exportProfile(profile),
                  "application/json",
                );
                say("Profile download requested.");
              })
            }
          >
            Export profile
          </Button>
          {name && (
            <Button
              onClick={async () => {
                if (
                  !shelf ||
                  !(await ask({
                    title: "Delete local profile?",
                    subject: name,
                    detail:
                      "This removes the profile from this browser. Existing analysis results stay unchanged.",
                    action: "Delete profile",
                  }))
                )
                  return;
                attempt(() => {
                  setShelf(saveProfiles(shelf, name));
                  choose();
                  say("Profile deleted.");
                });
              }}
            >
              Delete profile
            </Button>
          )}
        </div>
      </fieldset>
      <Notification as="p" role="status">
        {busy && <GraphLoader />}
        {busy ? "Reading local profile…" : notice}
      </Notification>
      {error && (
        <Notification as="p" role="alert">
          {error}
        </Notification>
      )}
      {result && (
        <>
          <h3 ref={heading} tabIndex={-1}>
            {result.rows.length} flags across {result.files} reviewed files
          </h3>
          <p>
            Branch data available for {result.branches} files.{" "}
            {result.counted ? "JSX counts reflect indexed syntax only." : "JSX index unavailable."}{" "}
            {nav.graph.optionsUsed.scanSecretPatterns
              ? "Only recorded pattern candidates are checked. Exclusions, the reporting cap and false matches affect coverage."
              : "Pattern scan was disabled."}{" "}
            Flags are review prompts.
          </p>
          <Records
            items={result.rows}
            empty={
              result.files
                ? "No recorded signals exceeded this profile."
                : "No files matched the folder."
            }
            render={(r) => (
              <>
                {r.reason}
                <Location nav={nav} id={r.id} line={r.line} />
              </>
            )}
          />
        </>
      )}
    </>
  );
}
