import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { Button } from "@/shared/ui/controls/Button";
import type { ProjectGraph, SavedWorkspaceRecord } from "@/core/contracts/types";
import { useConfirmation } from "@/shared/ui/overlays/Confirmation";
export function SessionPrivacy({
  graph,
  saved,
  forget,
}: {
  graph?: ProjectGraph;
  saved: SavedWorkspaceRecord[];
  forget: () => void;
}) {
  const ask = useConfirmation();
  const stored = graph && saved.find((item) => item.id === graph.id);
  return (
    <section className="ws-stack ws-ui ws-box" aria-label="Session privacy">
      <h3>
        {import.meta.env.MODE === "private"
          ? "Private build · local files only"
          : "Standard build · browser analysis"}
      </h3>
      <p>
        {graph
          ? `Active map in memory · ${graph.nodes.length} files · ${Object.keys(graph.sourceContents).length} with source. ${stored ? (stored.includesSourceText ? "A saved copy includes source." : "A map-only copy exists.") : "No saved copy."}`
          : "No active map. New imports stay in this tab until you choose Save."}
      </p>
      <p>
        {saved.length} saved in this browser profile. Preferences persist separately. Use storage
        controls to delete a saved project or clear app data.
      </p>
      {graph && (
        <Button
          onClick={async () => {
            if (
              await ask({
                title: "Close and forget this session?",
                subject: "Unsaved changes will be lost.",
                detail:
                  "Closes the map, previews and workers. Saved projects, preferences and existing downloads remain.",
                action: "Forget session",
              })
            )
              forget();
          }}
        >
          Close and forget this session
        </Button>
      )}
      <Disclosure>
        <summary className="cursor-pointer py-2">Verify local use</summary>
        <p>
          This describes the build policy. It does not monitor traffic. In a fresh browser profile
          open Network tools, load the app, clear the log and switch offline. Import a ZIP, search,
          inspect, save and export. Check for attempted external requests.
        </p>
        <p>
          {import.meta.env.MODE === "private"
            ? "No public importer or installed shell. Browser storage for files opened from disk may vary. Keep a local snapshot for recovery."
            : "Public repository imports contact GitHub only when submitted. Loading the hosted site and installing or repairing its optional offline shell may use the network. Remove that shell separately in Offline launch."}
        </p>
      </Disclosure>
    </section>
  );
}
