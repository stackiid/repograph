import { Input } from "@/shared/ui/controls/Input";
import { Button } from "@/shared/ui/controls/Button";
import { FileDrop } from "@/shared/ui/controls/FileDrop";
import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { actions } from "@/shared/brand/actions";
import { faFileImport } from "@fortawesome/free-solid-svg-icons";

interface ArchivePickerProps {
  zipInputRef: React.RefObject<HTMLInputElement | null>;
  setIsDragOver: React.Dispatch<React.SetStateAction<boolean>>;
  handleDrop: (e: React.DragEvent<HTMLDivElement>) => void;
  isDragOver: boolean;
  handleFileSelection: (file: File | undefined) => void;
  jsonInputRef: React.RefObject<HTMLInputElement | null>;
  isAnalyzing: boolean;
}

export function ArchivePicker({
  zipInputRef,
  setIsDragOver,
  handleDrop,
  isDragOver,
  handleFileSelection,
  jsonInputRef,
  isAnalyzing,
}: ArchivePickerProps) {
  return (
    <FileDrop
      active={isDragOver}
      disabled={isAnalyzing}
      role="group"
      aria-label="Repository file import"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
      onClick={() => zipInputRef.current?.click()}
      className={`rounded-xl border-2 border-dashed p-6 sm:p-8 transition-colors cursor-pointer ${
        isDragOver
          ? "border-[var(--accent-primary)] bg-[var(--accent-primary-soft)]"
          : "border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)]/70 hover:bg-[var(--bg-raised)]/60"
      }`}
    >
      <Input
        ref={zipInputRef}
        type="file"
        accept=".zip,application/zip,application/x-zip-compressed"
        className="hidden"
        onChange={(e) => {
          handleFileSelection(e.target.files?.[0]);
          e.currentTarget.value = "";
        }}
      />
      <Input
        ref={jsonInputRef}
        type="file"
        accept=".json,.repograph,application/json"
        className="hidden"
        onChange={(e) => {
          handleFileSelection(e.target.files?.[0]);
          e.currentTarget.value = "";
        }}
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono text-[var(--accent-primary)]">
            <FontAwesomeIcon icon={actions.zip} />
            PRIMARY DEPENDABLE IMPORT PATH
          </div>
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Drop a codebase .ZIP archive here
          </h2>
          <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
            Automatically filters <code className="font-mono">node_modules</code>,{" "}
            <code className="font-mono">.git</code>, <code className="font-mono">dist</code>, and
            binary files. Source code is parsed strictly as text and never executed.
          </p>
        </div>

        <div className="flex flex-col gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="primary"
            type="button"
            disabled={isAnalyzing}
            onClick={() => zipInputRef.current?.click()}
            className="px-4 py-2.5 rounded-lg text-xs font-semibold bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-[var(--on-accent)] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <FontAwesomeIcon icon={actions.browse} />
            Select .ZIP Archive
          </Button>
          <Button
            type="button"
            disabled={isAnalyzing}
            onClick={() => jsonInputRef.current?.click()}
            className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <FontAwesomeIcon icon={faFileImport} />
            Import .repograph or JSON
          </Button>
        </div>
      </div>
    </FileDrop>
  );
}
