import { useState, type RefObject } from "react";
import { Input } from "@/shared/ui/controls/Input";
import { FileDrop } from "@/shared/ui/controls/FileDrop";
import { Button } from "@/shared/ui/controls/Button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFolderOpen,
  faFileZipper,
  faFileCode,
  faLock,
  faArrowUpFromBracket,
} from "@fortawesome/free-solid-svg-icons";
import { MAX_SNAPSHOT_BYTES } from "@/core/contracts/validateGraph";
import type { AnalysisOptions } from "@/core/contracts/types";
type Picker = RefObject<HTMLInputElement | null>;
type Inputs = {
  zip: Picker;
  snap: Picker;
  choose: (file: File | undefined) => void;
  busy: boolean;
};
export function FileInputs({ zip, snap, choose, busy }: Inputs) {
  const select = (el: HTMLInputElement) => {
    choose(el.files?.[0]);
    el.value = "";
  };
  return (
    <>
      <Input
        type="file"
        hidden
        aria-label="Local ZIP file"
        disabled={busy}
        ref={zip}
        accept=".zip,application/zip,application/x-zip-compressed"
        onChange={(e) => select(e.currentTarget)}
      />
      <Input
        type="file"
        hidden
        aria-label="Snapshot file"
        disabled={busy}
        ref={snap}
        accept=".json,.repograph,application/json"
        onChange={(e) => select(e.currentTarget)}
      />
    </>
  );
}
function mib(n: number) {
  return Number((n / 1048576).toFixed(3)) + " MiB";
}
export function ArchivePicker({
  snapshot,
  open,
  choose,
  busy,
  options,
}: {
  snapshot: boolean;
  open: () => void;
  choose: Inputs["choose"];
  busy: boolean;
  options: AnalysisOptions;
}) {
  const [over, setOver] = useState(false);
  return (
    <div className="archive-panel">
      <FileDrop
        className="import-drop"
        active={over}
        disabled={busy}
        aria-label={snapshot ? "Snapshot file import" : "Repository file import"}
        onDragOver={() => setOver(true)}
        onDragLeave={(e) => {
          if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget))
            setOver(false);
        }}
        onDrop={(e) => {
          setOver(false);
          choose(e.dataTransfer.files[0]);
        }}
        onClick={open}
      >
        <div className="drop-art" aria-hidden="true">
          <FontAwesomeIcon icon={snapshot ? faFileCode : faFileZipper} />
          <span>
            <FontAwesomeIcon icon={faArrowUpFromBracket} />
          </span>
        </div>
        <h2>
          {over ? "Release to open" : snapshot ? "Reopen a snapshot" : "Drop your project ZIP here"}
        </h2>
        <p>
          {snapshot
            ? "Choose a .repograph or JSON export up to " + mib(MAX_SNAPSHOT_BYTES) + "."
            : "Or choose an archive from your device."}
        </p>
        <Button variant="primary" disabled={busy} onClick={open}>
          <FontAwesomeIcon icon={faFolderOpen} />
          {snapshot ? "Choose snapshot" : "Choose ZIP file"}
        </Button>
      </FileDrop>
      {snapshot ? (
        <p className="local-note">
          <FontAwesomeIcon icon={faLock} />
          Analysis-only snapshots open without source. Saving is a separate action.
        </p>
      ) : (
        <div className="limit-list" aria-label="Active ZIP limits">
          {[
            [
              options.maxArchiveBytes === 1_000_000_000
                ? "1 GB"
                : (options.maxArchiveBytes / 1_000_000).toLocaleString("en-US", {
                    maximumFractionDigits: 2,
                  }) + " MB",
              options.maxArchiveBytes === 1_000_000_000 ? "ZIP" : "ZIP · 1 GB max",
            ],
            [mib(options.maxDecompressedBytes), "source budget"],
            [options.maxFileCount.toLocaleString("en-US"), "files"],
            [mib(options.maxSingleFileBytes), "per text file"],
          ].map(([value, label]) => (
            <div key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
