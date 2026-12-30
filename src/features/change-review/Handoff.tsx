import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { useState } from "react";
import { createPortal } from "react-dom";
import type { Pair, Review } from "@/core/review/model";
import {
  makeReport,
  serialize,
  readReport,
  markdown,
  canJump,
  type Decision,
  type Report,
} from "@/core/review/reports";
import { identity } from "@/core/review/review";
import { triggerBrowserDownload } from "@/core/export/download";
import { Button } from "@/shared/ui/controls/Button";
import { SourcePeek } from "./SourcePeek";
import { Pick, Tick } from "./Controls";

export function ReportTools({
  pair,
  result,
  decisions,
}: {
  pair: Pair;
  result: Review;
  decisions: Map<string, Decision>;
}) {
  const [paths, setPaths] = useState(false),
    [error, warn] = useState(""),
    [shown, setShown] = useState<Map<string, Decision>>();
  const preview = shown === decisions;
  function show(value: boolean) {
    setShown(value ? decisions : undefined);
  }
  function toggle(v: boolean) {
    setPaths(v);
    warn("");
    show(false);
  }
  const report = makeReport(pair, result, decisions, paths);
  function save(format: string) {
    try {
      const raw = serialize(report);
      if (format === "print") {
        window.print();
        return;
      }
      triggerBrowserDownload(
        "repograph-review." + format,
        format === "json" ? raw : markdown(report),
        format === "json" ? "application/json" : "text/markdown",
      );
    } catch {
      warn("Unable to prepare this report. Remove paths or narrow the review.");
    }
  }
  return (
    <Disclosure
      className="cr-report"
      onToggle={(e) => {
        if (!e.currentTarget.open) toggle(false);
      }}
    >
      <summary>Export review</summary>
      <p>
        Includes input counts, evidence categories, limits and checklist states across all filters.
        Excludes source, symbols, private reasons, patch text, history records and raw coverage.
      </p>
      <Tick checked={paths} on={toggle}>
        Include sensitive project paths, line numbers and a local match key
      </Tick>
      <p>
        {paths
          ? "Share only with a trusted recipient. Names in paths may identify people."
          : "Redacted by default. The recipient can read the review without file jumps."}
      </p>
      <Button onClick={() => show(!preview)} aria-expanded={preview}>
        {preview ? "Hide preview" : "Preview review"}
      </Button>
      {preview && (
        <>
          <pre tabIndex={0} aria-label="Review preview">
            {markdown(report)}
          </pre>
          <Disclosure>
            <summary>Exact JSON fields</summary>
            <pre tabIndex={0}>{JSON.stringify(report, null, 2)}</pre>
          </Disclosure>
          <div className="ins-actions">
            <Button onClick={() => save("md")}>Markdown</Button>
            <Button onClick={() => save("json")}>Review JSON</Button>
            <Button onClick={() => save("print")}>Print or PDF</Button>
          </div>
          {createPortal(
            <article className="cr-paper">
              <h1>RepoGraph change review</h1>
              <pre>{markdown(report).split("\n").slice(1).join("\n")}</pre>
            </article>,
            document.body,
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </Disclosure>
  );
}

export function OpenReview({ graph }: { graph: Pair["candidate"] }) {
  const [report, set] = useState<Report>(),
    [key, match] = useState(""),
    [msg, say] = useState(""),
    [limit, more] = useState(20);
  async function open(file: File) {
    try {
      if (file.size > 4194304) throw Error();
      const data = readReport(await file.text());
      set(data);
      more(20);
      match("");
      say("Opened as read-only. No decisions applied.");
    } catch {
      say("Invalid, unsafe or oversized review. Your map is unchanged.");
    }
  }
  async function attach() {
    try {
      const id = await identity(graph);
      if (id !== report?.key) {
        say("Revision mismatch. Source jumps disabled.");
        return;
      }
      match(id);
      say("Matching candidate. Only candidate locations with available source can open.");
    } catch {
      say("Cannot verify this map in this browser. Read-only mode.");
    }
  }
  return (
    <Disclosure>
      <summary>Open offline review</summary>
      <Pick label="Choose a review JSON" accept=".json" read={open} />
      <p role="status">{msg}</p>
      {report && (
        <>
          <strong>
            {report.scope} · {report.mode} · {report.items.length} of {report.total} findings
          </strong>
          <p>
            Candidate · {report.candidate.files} files · {report.candidate.links} links ·{" "}
            {report.candidate.excluded} excluded
          </p>
          {report.limits.map((l, i) => (
            <p key={i}>{l}</p>
          ))}
          {report.key && report.scope === "Local paths" ? (
            <Button onClick={attach}>Match current map</Button>
          ) : (
            <p>Redacted or no reliable key. Automatic jumps disabled.</p>
          )}
          {report.items.slice(0, limit).map((item, i) => (
            <div className="cr-imported" key={i}>
              <b>
                {item.section} · {item.reason}
              </b>{" "}
              · {item.revision} · {item.priority} · {item.confidence} · {item.status}
              {item.path && (
                <code>
                  {item.path} · L{item.line}
                </code>
              )}
              {canJump(graph, key, report, item) && (
                <SourcePeek graph={graph} file={item.path!} line={item.line} />
              )}
            </div>
          ))}
          {report.items.length > limit && (
            <Button onClick={() => more(limit + 40)}>Show more findings</Button>
          )}
        </>
      )}
    </Disclosure>
  );
}
