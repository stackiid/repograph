import { Button } from "@/shared/ui/controls/Button";
import { TextArea } from "@/shared/ui/controls/TextArea";
import { Input } from "@/shared/ui/controls/Input";
import { Notification } from "@/shared/ui/feedback/Notification";
import { useMemo, useState } from "react";
import type { ProjectGraph } from "@/core/contracts/types";
import type { RuleSet } from "@/core/contracts/rules";
import { MAX_RULE_BYTES, parseRules } from "@/core/rules/schema";
import { applyRules } from "@/core/rules/apply";
import { evaluateRules } from "@/core/rules/evaluate";
import { preset } from "@/core/rules/presets";
import { triggerBrowserDownload } from "@/core/export/download";
import { EntryPicker } from "./EntryPicker";
import { PolicyResults } from "./Findings";
import type { Navigation } from "./navigation";
const message = (e: unknown) =>
  e instanceof Error ? e.message : "Check the rule file and try again.";
const format = (rules: RuleSet) => {
  const pretty = JSON.stringify(rules, null, 2);
  return new TextEncoder().encode(pretty).length > MAX_RULE_BYTES ? JSON.stringify(rules) : pretty;
};
export function RuleEditor({ nav, apply }: { nav: Navigation; apply: (g: ProjectGraph) => void }) {
  const graph = nav.data.graph;
  const [text, setText] = useState(() => format(graph.rules));
  const [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, setBusy] = useState(false);
  const [evidence, showEvidence] = useState("");
  const edge = nav.data.edges.get(evidence);
  const [preview, setPreview] = useState<ReturnType<typeof evaluateRules> | null>(null);
  const parsed = useMemo(() => {
    try {
      return { draft: parseRules(text) };
    } catch (err) {
      return { error: message(err) };
    }
  }, [text]);
  function edit(next: string) {
    showEvidence("");
    setText(next);
    setPreview(null);
    setError("");
    setNotice("");
  }
  function update(next: RuleSet) {
    edit(format(next));
  }
  function test() {
    setPreview(null);
    setError("");
    setNotice("");
    try {
      const r = evaluateRules(graph, parseRules(text));
      setPreview(r);
      setNotice("Preview ready. Applied rules are unchanged.");
    } catch (err) {
      setError(message(err));
    }
  }
  async function importFile(f: File) {
    setBusy(true);
    setPreview(null);
    setNotice("");
    setError("");
    try {
      if (f.size > MAX_RULE_BYTES) throw new Error("Choose a rule file of 64 KiB or less.");
      const value = await f.text();
      parseRules(value);
      edit(value);
      setNotice("Rules imported as a draft. Preview before applying.");
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  function commit() {
    if (!preview) return;
    try {
      const next = applyRules(graph, parseRules(text));
      apply(next);
      update(next.rules);
      setNotice(
        "Rules applied to this session. Use Save in the workspace toolbar to keep them in this browser.",
      );
    } catch (err) {
      setError(message(err));
      setPreview(null);
    }
  }
  function download() {
    try {
      const r = parseRules(text);
      evaluateRules(graph, r);
      triggerBrowserDownload("repograph-rules.json", JSON.stringify(r), "application/json");
      setError("");
      setNotice("Validated draft exported.");
    } catch (err) {
      setError(message(err));
    }
  }
  return (
    <>
      <p className="ar-note">
        Changes stay in this draft until you preview and apply. Closing the dashboard discards
        unapplied changes. Presets replace the draft.
      </p>
      <fieldset className="ar-split ar-editor" disabled={busy}>
        <section>
          <h3>Rule editor</h3>
          <div className="ar-tools">
            <Button className="ar-button" onClick={() => update(preset("Layers"))}>
              Layer preset
            </Button>
            <Button className="ar-button" onClick={() => update(preset("Packages"))}>
              Package preset
            </Button>
            <Button className="ar-button" onClick={() => update(preset("Reset"))}>
              Empty draft
            </Button>
            <Button className="ar-button" onClick={() => update(graph.rules)}>
              Revert draft
            </Button>
          </div>
          <label>
            Rules JSON
            <TextArea
              value={text}
              onChange={(e) => edit(e.target.value)}
              spellCheck={false}
              rows={15}
              aria-invalid={!!parsed.error}
            />
          </label>
          <div className="ar-tools">
            <Button className="ar-button" onClick={test}>
              Preview rules
            </Button>
            <Button className="ar-button primary" disabled={!preview || !!error} onClick={commit}>
              Apply rules
            </Button>
            <Button className="ar-button" onClick={download}>
              Export rules
            </Button>
          </div>
          <label>
            Import rules
            <Input
              type="file"
              accept=".json,application/json"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) void importFile(f);
              }}
            />
          </label>
          {(error || parsed.error) && (
            <Notification as="p" role="alert" className="ar-warn">
              {error || parsed.error}
            </Notification>
          )}
          <Notification as="p" role="status">
            {busy ? "Reading rule file…" : notice}
          </Notification>
        </section>
        <section>
          {preview ? (
            <>
              <h3>
                Preview · {preview.entries.size} {preview.entries.size === 1 ? "entry" : "entries"}
              </h3>
              <PolicyResults result={preview} inspect={showEvidence} />
              {edge && (
                <Notification as="div" role="status">
                  <h4>
                    {edge.source} → {edge.target}
                  </h4>
                  {edge.evidence.slice(0, 12).map((e) => (
                    <p key={e.statementId}>
                      L{e.line}:{e.column} · {e.kind} · {e.confidence} · {e.explanation}
                    </p>
                  ))}
                  {edge.evidence.length > 12 && (
                    <p>First 12 statements. See the graph for all evidence.</p>
                  )}
                </Notification>
              )}
            </>
          ) : (
            <>
              <h3>How matching works</h3>
              <p>
                Use exact file paths or end a folder with / to include its descendants. Names and
                paths are case-sensitive. Group paths cannot overlap within a policy.
              </p>
              <p>
                Layer allow lists name permitted targets. Owner allow lists use null for any owner
                or [] for none. A deny list blocks named owners. Dependencies within a group are
                allowed.
              </p>
              <p>
                Exclude skips either endpoint. Exceptions skip an ordered pair, for example{" "}
                <code>{'{"from":"src/ui/view.ts","to":"src/data/"}'}</code>. These filters affect
                policy checks only.
              </p>
            </>
          )}
          {parsed.draft && <EntryPicker graph={graph} draft={parsed.draft} update={update} />}
        </section>
      </fieldset>
    </>
  );
}
