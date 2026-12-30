import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRightArrowLeft, faCodeCompare } from "@fortawesome/free-solid-svg-icons";
import { Button } from "@/shared/ui/controls/Button";
import { Input } from "@/shared/ui/controls/Input";
import { DEFAULT_ANALYSIS_OPTIONS, type ProjectGraph } from "@/core/contracts/types";
import { openSnapshotFile } from "@/core/export/bundle/open";
import { analyzeInBrowser } from "@/workers/analyzeInBrowser";
import { reviewInBrowser } from "@/workers/reviewInBrowser";
import { parseRules } from "@/core/rules/schema";
import { applyRules } from "@/core/rules/apply";
import { inputCap, revision, type Review, type Side, type Plan } from "@/core/review/model";
import { reconcile, type Decision } from "@/core/review/reports";
import { Menu, Pick, Tick } from "./Controls";
import { Revision, type Slot, type Context } from "./Revision";
import { Findings } from "./Findings";
import { OpenReview } from "./Handoff";
import { Pulse } from "./Pulse";
import "./review.css";

async function text(f?: File) {
  if (!f) return undefined;
  if (f.size > inputCap || !f.size) throw Error("Choose a nonempty UTF-8 file up to 4 MiB.");
  return new TextDecoder("utf-8", { fatal: true }).decode(await f.arrayBuffer());
}
type Output = { report: Review; candidate: ProjectGraph; base?: ProjectGraph };
type Attachment = "patch" | "history" | "coverage" | "rules";
const addOns: Record<Attachment, [string, string]> = {
  patch: ["Unified Git diff", ".patch,.diff,.txt"],
  history: ["History summary v1", ".json"],
  coverage: ["LCOV tracefile", ".info,.lcov,.txt"],
  rules: ["Shared rule baseline", ".json"],
};
export function ReviewChanges({ context }: { context: Context }) {
  const { graph, previous } = context;
  const [left, setLeft] = useState<Slot>(
    previous ? { label: "prev", value: previous } : { label: "none" },
  );
  const [right, setRight] = useState<Slot>({ label: "active", value: graph });
  const [attachments, attach] = useState<Partial<Record<Attachment, File>>>({});
  const [covered, assign] = useState<{ side: Side; revision: string }>(),
    [locator, root] = useState("");
  const [target, select] = useState<Side>("candidate"),
    [file, choose] = useState(""),
    [symbol, definition] = useState("");
  const [types, setTypes] = useState(true),
    [inferred, setInferred] = useState(true);
  const [decisions, record] = useState(new Map<string, Decision>());
  const [output, show] = useState<Output>(),
    [error, warn] = useState(""),
    [message, say] = useState("");
  const [dirty, mark] = useState(false);
  const task = useRef<AbortController | null>(null),
    top = useRef<HTMLDivElement>(null);
  const active = target === "base" ? left.value : right.value;
  const selected = active?.nodes.find((n) => n.id === file);
  const exported = selected?.symbols.find((s) => s.id === symbol)?.exported;
  function cancel() {
    task.current?.abort();
    task.current = null;
    say("");
  }
  useEffect(() => () => task.current?.abort(), []);
  function scratch() {
    cancel();
    mark(true);
    warn("");
  }
  function reset() {
    scratch();
    select("candidate");
    choose("");
    definition("");
  }
  const busy = !!message;
  function fail(e: unknown) {
    if (!task.current?.signal.aborted)
      warn(e instanceof Error ? e.message : "Cannot read that input.");
  }
  async function open(f: File, base: boolean) {
    cancel();
    warn("");
    mark(true);
    const c = new AbortController();
    task.current = c;
    say("Checking local revision...");
    try {
      const zip = f.name.toLowerCase().endsWith(".zip");
      if (zip && f.size > DEFAULT_ANALYSIS_OPTIONS.maxArchiveBytes)
        throw Error("ZIP exceeds 1 GB.");
      const g = zip
        ? await analyzeInBrowser(
            f,
            { name: f.name, sourceKind: "zip-upload", sourceOriginLabel: "Local ZIP" },
            DEFAULT_ANALYSIS_OPTIONS,
            (e) => {
              if (!c.signal.aborted) say(e.message);
            },
            c.signal,
          )
        : (await openSnapshotFile(f, c.signal)).graph;
      c.signal.throwIfAborted();
      reset();
      (base ? setLeft : setRight)({ value: g, label: "import" });
    } catch (e) {
      if (!c.signal.aborted) fail(e);
    } finally {
      if (task.current === c) cancel();
    }
  }
  async function run(simulate = false) {
    cancel();
    warn("");
    mark(true);
    const c = new AbortController();
    task.current = c;
    say("Checking evidence and tracing dependents...");
    try {
      let candidate = right.value,
        base = left.value;
      if (!candidate) throw Error("Choose a candidate.");
      const [patch, history, input, rules] = await Promise.all([
        text(attachments.patch),
        text(attachments.history),
        text(attachments.coverage),
        text(attachments.rules),
      ]);
      if (rules) {
        const validated = parseRules(rules);
        candidate = applyRules(candidate, validated);
        if (base) base = applyRules(base, validated);
      }
      const plan: Plan = {
        candidate,
        base,
        types,
        inferred,
        patch,
        history,
        coverage: input && covered ? { ...covered, input, root: locator } : undefined,
        focus: file ? { side: target, file, symbol: symbol || undefined, simulate } : undefined,
      };
      c.signal.throwIfAborted();
      const report = await reviewInBrowser(plan, c.signal);
      c.signal.throwIfAborted();
      record((previous) => reconcile(report, previous));
      show({ report, candidate, base });
      mark(false);
      requestAnimationFrame(() => {
        top.current?.focus({ preventScroll: true });
        top.current?.scrollIntoView({ block: "start" });
      });
    } catch (e) {
      if (!c.signal.aborted) fail(e);
    } finally {
      if (task.current === c) cancel();
    }
  }
  return (
    <div className="cr">
      <Pulse graph={graph} />
      <div className="cr-pair">
        <Revision
          context={context}
          slot={left}
          label="Base"
          busy={busy}
          read={(f) => open(f, true)}
          update={(v) => {
            reset();
            setLeft(v);
          }}
        />
        <Button
          className="cr-swap"
          aria-label="Swap revisions"
          disabled={busy || !left.value}
          onClick={() => {
            reset();
            setLeft(right);
            setRight(left);
          }}
        >
          <FontAwesomeIcon icon={faArrowRightArrowLeft} />
        </Button>
        <Revision
          context={context}
          slot={right}
          label="Candidate"
          busy={busy}
          read={(f) => open(f, false)}
          update={(v) => {
            reset();
            setRight(v);
          }}
        />
      </div>
      <Disclosure>
        <summary>Optional evidence · {Object.keys(attachments).length} selected</summary>
        <p>
          Local only. A patch selects matching paths. It cannot reconstruct a revision. LCOV is
          measured line data attributed by you. Only load matching reports. Use history v1 from the
          local recipe. A shared rule file overrides both baselines for this run.
        </p>
        <div className="cr-grid">
          {(Object.keys(addOns) as Attachment[]).map((k) => (
            <div key={k}>
              {k === "coverage" && (
                <>
                  <Menu
                    label="Coverage revision"
                    value={covered?.side ?? "candidate"}
                    options={left.value ? ["candidate", "base"] : ["candidate"]}
                    pick={(v) => {
                      scratch();
                      const side = v as Side;
                      assign({ side, revision: "" });
                      attach(({ coverage: _, ...rest }) => rest);
                    }}
                  />
                  <label>
                    Local source root (optional)
                    <Input
                      value={locator}
                      onChange={(e) => {
                        scratch();
                        root(e.target.value);
                      }}
                      placeholder="Strip prefix from SF paths"
                    />
                  </label>
                </>
              )}
              <Pick
                label={addOns[k][0]}
                accept={addOns[k][1]}
                read={(f) => {
                  scratch();
                  if (k === "coverage") {
                    const side = covered?.side ?? "candidate";
                    const g = side === "base" ? left.value : right.value;
                    if (!g) {
                      warn("Choose a coverage revision first.");
                      return;
                    }
                    assign({ side, revision: revision(g) });
                  }
                  attach({ ...attachments, [k]: f });
                }}
              />
              {attachments[k] && (
                <Button
                  variant="quiet"
                  onClick={() => {
                    scratch();
                    const next = { ...attachments };
                    delete next[k];
                    attach(next);
                  }}
                >
                  Remove {attachments[k]?.name}
                </Button>
              )}
            </div>
          ))}
        </div>
      </Disclosure>
      <Disclosure>
        <summary>Trace a file or simulate removing an export</summary>
        <div className="cr-grid">
          <Menu
            label="Trace revision"
            options={left.value ? ["candidate", "base"] : ["candidate"]}
            value={target}
            pick={(v) => {
              scratch();
              select(v as Side);
              choose("");
              definition("");
            }}
          />
          <Menu
            label="Starting file"
            options={[
              ["", "Changed declarations"],
              ...(active?.nodes.map((n) => [n.id, n.path] as [string, string]) ?? []),
            ]}
            value={file}
            pick={(v) => {
              scratch();
              choose(v);
              definition("");
            }}
          />
          {selected && (
            <Menu
              label="Declaration"
              options={[
                ["", "Whole file"],
                ...selected.symbols.map(
                  (s) =>
                    [s.id, s.name + " · L" + s.line + (s.exported ? " · export" : "")] as [
                      string,
                      string,
                    ],
                ),
              ]}
              value={symbol}
              pick={(v) => {
                scratch();
                definition(v);
              }}
            />
          )}
        </div>
        <Button disabled={!exported || busy} onClick={() => run(true)}>
          What if I remove this export?
        </Button>
        <p>
          Select an exported declaration to simulate its removal. No file or saved graph changes.
        </p>
      </Disclosure>
      <div className="cr-options">
        <Tick
          checked={types}
          on={(v) => {
            scratch();
            setTypes(v);
          }}
        >
          Type-only links
        </Tick>
        <Tick
          checked={inferred}
          on={(v) => {
            scratch();
            setInferred(v);
          }}
        >
          Inferred paths
        </Tick>
      </div>
      <small>
        These switches affect impact paths. Structural differences use both complete maps.
      </small>
      <div className="ins-actions">
        <Button variant="primary" disabled={busy || !right.value} onClick={() => run()}>
          <FontAwesomeIcon icon={faCodeCompare} />
          {left.value ? "Compare revisions" : file ? "Trace selection" : "Inspect candidate"}
        </Button>
        {busy && <Button onClick={cancel}>Cancel review</Button>}
      </div>
      {busy && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
      <OpenReview graph={graph} />
      <Disclosure>
        <summary>Language and evidence limits</summary>
        <p>
          JavaScript and TypeScript · named imports, aliases, supported re-exports and local calls.
          JSX and hook references can be inferred. Python · explicit imports and supported lexical
          calls. Java · indexed classes and unique static methods. Go · resolvable package
          references. Others · use recorded adapter evidence only.
        </p>
        <p>
          Unsupported spans, shadowing, repeated names, computed keys, reflection and dynamic
          dispatch can leave gaps. Inspect source before drawing conclusions. No assertion or
          execution is verified.
        </p>
      </Disclosure>
      <div ref={top} tabIndex={-1} className="cr-results">
        {output && dirty && (
          <p role="status">Inputs changed. Run again to update the previous results.</p>
        )}
        {output && !dirty && (
          <Findings result={output.report} pair={output} decisions={decisions} update={record} />
        )}
      </div>
    </div>
  );
}
