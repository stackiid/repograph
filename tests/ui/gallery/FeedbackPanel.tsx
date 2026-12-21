import { useState } from "react";
import { Button } from "@/shared/ui/controls/Button";
import { SearchField } from "@/shared/ui/controls/SearchField";
import { Progress } from "@/shared/ui/feedback/Progress";
import { Notification } from "@/shared/ui/feedback/Notification";
import { Table } from "@/shared/ui/layout/Table";
import { ScrollArea } from "@/shared/ui/layout/ScrollArea";
import { Menu } from "@/shared/ui/navigation/Menu";
import { useConfirmation } from "@/shared/ui/overlays/Confirmation";
import { files } from "./DependencyMap";
const states = {
  pending: ["Loading", "Analyzing file 4 of 6"],
  error: ["Error", "Archive interrupted. Choose a complete ZIP and try again."],
  partial: ["Partial", "Four files analyzed. Two files exceeded the size limit."],
  offline: ["Offline", "Offline. Local analysis is available. Public imports need a connection."],
  conflict: ["Conflict", "Another tab saved changes. Reopen the project before saving."],
  cancelled: ["Cancelled", "Analysis cancelled. You can choose another ZIP."],
  ready: ["Complete", "All 6 files analyzed."],
} as const;
type State = keyof typeof states;
export function FeedbackPanel() {
  const [q, find] = useState(""),
    [state, change] = useState<State>("pending"),
    [deleted, remove] = useState(false),
    [notice, tell] = useState("");
  const ask = useConfirmation();
  async function clear() {
    if (
      await ask({
        title: "Remove sample project?",
        subject: "storefront",
        detail: "This hides the sample from the preview. Your saved projects stay on this device.",
        action: "Remove sample",
      })
    ) {
      remove(true);
      tell("Sample removed.");
    } else tell("Removal cancelled.");
  }
  const results = deleted
    ? []
    : files.filter((name) => name.toLowerCase().includes(q.toLowerCase().trim()));
  return (
    <div className="shell split">
      <div className="stack">
        <h2>Analyzed files</h2>
        <SearchField
          aria-label="Find a file"
          placeholder="Find a file"
          value={q}
          onChange={(e) => find(e.target.value)}
        />
        <ScrollArea role="region" aria-label="Search results" tabIndex={0} className="results">
          <Table aria-label="Matching files">
            <thead>
              <tr>
                <th>File</th>
                <th>Type</th>
              </tr>
            </thead>
            <tbody>
              {results.map((name) => (
                <tr key={name}>
                  <td>{name}</td>
                  <td>{name.split(".")[1]}</td>
                </tr>
              ))}
            </tbody>
          </Table>
          {!results.length && (
            <Notification>{deleted ? "No project loaded." : "No matching files."}</Notification>
          )}
        </ScrollArea>
      </div>
      <div className="stack">
        <div className="line">
          <h2>Analysis</h2>
          <Menu
            label="Show state"
            items={[
              { label: "Loading", run: () => change("pending") },
              { label: "Unavailable", disabled: true, run: () => {} },
              ...(Object.keys(states) as State[])
                .slice(1)
                .map((id) => ({ label: states[id][0], run: () => change(id) })),
            ]}
          />
        </div>
        {["pending", "ready", "partial"].includes(state) && (
          <Progress aria-label="Analysis progress" max={6} value={state === "ready" ? 6 : 4} />
        )}
        <Notification tone={state === "error" || state === "conflict" ? "error" : "notice"}>
          {states[state][1]}
        </Notification>
        <Button
          variant="primary"
          disabled={deleted}
          busy={state === "pending"}
          onClick={() => change("pending")}
        >
          {state === "pending" ? "Analyzing sample" : "Run again"}
        </Button>
        <hr />
        <h2>Sample project</h2>
        <p>Rehearse a removal or cancel to keep the sample.</p>
        {deleted ? (
          <Button
            onClick={() => {
              remove(false);
              find("");
              tell("Sample restored.");
            }}
          >
            Restore sample
          </Button>
        ) : (
          <Button onClick={clear}>Remove sample</Button>
        )}
        <Notification>{notice}</Notification>
      </div>
    </div>
  );
}
