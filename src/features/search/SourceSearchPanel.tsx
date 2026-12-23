import { GraphLoader } from "@/shared/ui/feedback/GraphLoader";
import { SearchField } from "@/shared/ui/controls/SearchField";
import { Select, Choice } from "@/shared/ui/controls/Select";
import { Checkbox } from "@/shared/ui/controls/Checkbox";
import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { Notification } from "@/shared/ui/feedback/Notification";
import { Button } from "@/shared/ui/controls/Button";

import type { ProjectGraph } from "@/core/contracts/types";
import type { SearchMode } from "@/core/search/projectSearch";
import { readSource } from "@/core/source/document";
import { useSourceSearch } from "./searchSource";
interface Props {
  mode: SearchMode;
  choose: (v: SearchMode) => void;
  graph: ProjectGraph;
  sourceQuery: string;
  setSourceQuery: (v: string) => void;
  caseSensitive: boolean;
  setCaseSensitive: (v: boolean) => void;
  onSelectNode: (id: string) => void;
  onOpenSourceAtLine: (id: string, line?: number) => void;
}
export function SourceSearchPanel({
  mode,
  choose,
  graph,
  sourceQuery,
  setSourceQuery,
  caseSensitive,
  setCaseSensitive,
  onSelectNode,
  onOpenSourceAtLine,
}: Props) {
  const { state, runAgain, cancel } = useSourceSearch(graph, sourceQuery, mode, caseSensitive),
    { result } = state;
  const unit =
    mode === "identifier"
      ? "identifier occurrence"
      : mode === "filename"
        ? "file path"
        : "matching line";
  return (
    <section
      aria-label="Project search"
      className="flex-1 overflow-auto p-3 space-y-3 text-xs text-[var(--text-secondary)]"
    >
      <label className="block" htmlFor="full-source-search">
        Search project
      </label>
      <SearchField
        type="search"
        id="full-source-search"
        maxLength={256}
        value={sourceQuery}
        onChange={(e) => setSourceQuery(e.target.value)}
        placeholder="Search files in this workspace"
        className="w-full px-3 py-2 rounded-md bg-[var(--bg-canvas)] border border-[var(--border-default)] text-[var(--text-primary)]"
      />
      <div className="flex items-center gap-2 flex-wrap">
        <Select
          aria-label="Search mode"
          value={mode}
          onValueChange={(choiceValue) => choose(choiceValue as SearchMode)}
          className="p-1 rounded bg-[var(--bg-raised)]"
        >
          <Choice value="source">Source text</Choice>
          <Choice value="identifier">Identifiers</Choice>
          <Choice value="filename">Filenames</Choice>
          <Choice value="regex">Safe regex</Choice>
        </Select>
        <label>
          <Checkbox
            type="checkbox"
            checked={caseSensitive}
            onChange={() => setCaseSensitive(!caseSensitive)}
          />{" "}
          Match case
        </label>
      </div>
      {mode === "regex" && (
        <p>
          Line patterns up to 128 characters. Use ^, $, ., [a-z], \d, \w, \s, +, * or ?. No groups,
          alternatives, backreferences or empty matches.
        </p>
      )}
      {mode === "identifier" && (
        <p>
          Declarations and indexed uses.{" "}
          {graph.references && graph.optionsUsed.includeSymbolEdges
            ? ""
            : "References unavailable for this analysis."}
        </p>
      )}
      <Disclosure>
        <summary>Search limits</summary>
        <p>
          Up to 200 results, 500,000 records or 32 Mi characters. Regex work is capped at 32 Mi
          character and pattern pairs. Files over 4 Mi characters, binary files and lines over
          16,384 characters are skipped.
        </p>
      </Disclosure>
      {state.error && (
        <Notification as="p" role="alert">
          {state.error}
        </Notification>
      )}
      <Notification as="div" role="status">
        {state.status === "idle" && "Enter a query to search this project."}
        {state.status === "searching" && (
          <>
            <GraphLoader /> Searching · {state.scanned} files{" "}
            <Button className="underline" onClick={cancel}>
              Cancel search
            </Button>
          </>
        )}
        {state.status === "cancelled" && (
          <>
            Search cancelled.{" "}
            <Button className="underline" onClick={runAgain}>
              Search again
            </Button>
          </>
        )}
        {result && (
          <>
            {result.hits.length}
            {result.limit ? "+" : ""} {unit}
            {result.hits.length !== 1 && "s"} · {result.scanned} file{result.scanned !== 1 && "s"}{" "}
            fully scanned. {result.limit && "Stopped at " + result.limit + ". Narrow your query."}
            {!!result.skipped && (
              <p>
                {result.skipped} file{result.skipped !== 1 && "s"} skipped due to missing, binary or
                oversized source.
              </p>
            )}
            {!!result.longLines && (
              <p>
                {result.longLines} long line{result.longLines !== 1 && "s"} skipped.
              </p>
            )}
          </>
        )}
      </Notification>
      {result?.hits.map((h, i) => {
        const source = h.line !== undefined && readSource(graph, h.fileId) !== undefined;
        return (
          <Button
            key={i}
            className="block w-full text-left rounded-md p-2 bg-[var(--bg-raised)] hover:bg-[var(--bg-hover)] break-all"
            onClick={() => {
              onSelectNode(h.fileId);
              if (source) onOpenSourceAtLine(h.fileId, h.line);
            }}
          >
            <span className="text-[var(--accent-primary)]">
              {h.fileId}
              {h.line ? " · L" + h.line : ""}
              {source ? "" : " · Select file"}
            </span>
            <span className="block font-mono">{h.preview}</span>
          </Button>
        );
      })}
    </section>
  );
}
