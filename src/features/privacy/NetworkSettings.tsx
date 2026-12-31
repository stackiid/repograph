import { Checkbox } from "@/shared/ui/controls/Checkbox";
import { Notification } from "@/shared/ui/feedback/Notification";
import { Disclosure } from "@/shared/ui/navigation/Disclosure";
import { githubHosts } from "@/core/privacy/network";
export function NetworkSettings({
  strict,
  change,
}: {
  strict: boolean;
  change: (enabled: boolean) => void;
}) {
  return (
    <section className="ws-stack ws-ui ws-box" aria-label="Network and local data">
      <h3>Network and local data</h3>
      <p>
        ZIP analysis, search and exports run in this browser. RepoGraph sends no local files,
        results or usage analytics.
      </p>
      <label className="ws-inline">
        <Checkbox type="checkbox" checked={strict} onChange={(e) => change(e.target.checked)} />
        Strict Local-Only Mode
      </label>
      <Notification as="p" role="status">
        {strict
          ? "GitHub requests, external links and manual offline downloads are blocked."
          : import.meta.env.MODE !== "private"
            ? "Public import and offline installation are available on request."
            : "Analysis stays local. Offline installation is optional."}
      </Notification>
      <Disclosure>
        <summary>Requests and storage</summary>
        <div className="ws-stack" style={{ marginTop: 10 }}>
          <p>
            <strong>App host.</strong> Opening this page requests the app. An installed browser
            worker can check for updates and fetch index.html from this host, even in strict mode.
            Clear the offline cache to unregister it. The browser can send standard request
            information such as your IP address.
          </p>
          {import.meta.env.MODE !== "private" ? (
            <p>
              <strong>Public import.</strong> {githubHosts[0]} receives the owner, repository and
              ref. {githubHosts[1]} receives those identifiers and each requested public file path.
              Requests omit credentials and referrers. The GitHub link and ZIP fallback open
              github.com in a new tab, where GitHub can redirect a download. The graph attribution
              links to reactflow.dev when external links are enabled.
            </p>
          ) : (
            <p>Use a local ZIP, folder or snapshot. No public repository API is active.</p>
          )}
          <p>
            <strong>On this device.</strong> Preferences live in local storage. Saved projects with
            available source, views, notes and recovery drafts use IndexedDB. The optional offline
            cache stores the app only. Icons and workers are bundled. Fonts use local system
            resources.
          </p>
        </div>
      </Disclosure>
    </section>
  );
}
