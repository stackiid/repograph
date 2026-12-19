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
        <p role="alert">
          Local profiles unavailable. Run or export a draft, then check browser storage.
        </p>
      )}
      <fieldset disabled={busy}>
        <legend>Choose a local profile or create a draft</legend>
        <div className="ins-grid">
          <label>
            Saved profile
            <select
              value={name}
              onChange={(e) => choose(shelf?.profiles.find((x) => x.name === e.target.value))}
            >
              <option value="">New profile</option>
              {shelf?.profiles.map((x) => <option key={x.name}>{x.name}</option>)}
            </select>
          </label>
          <label>
            Import profile JSON
            <input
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
          <button
            className="rg-primary"
            onClick={() =>
              attempt(() => {
                report(evaluateProfile(nav.graph, profile));
                requestAnimationFrame(() => heading.current?.focus());
              })
            }
          >
            Run profile
          </button>
          <button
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
          </button>
          <button onClick={() => choose()}>New profile</button>
          <button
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
          </button>
          {name && (
            <button
              onClick={() =>
                attempt(() => {
                  if (shelf && window.confirm("Delete this local profile?")) {
                    setShelf(saveProfiles(shelf, name));
                    choose();
                    say("Profile deleted.");
                  }
                })
              }
            >
              Delete profile
            </button>
          )}
        </div>
      </fieldset>
      <p role="status">{busy ? "Reading local profile…" : notice}</p>
      {error && <p role="alert">{error}</p>}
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
