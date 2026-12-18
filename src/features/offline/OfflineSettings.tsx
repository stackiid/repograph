import { useState, useEffect } from "react";
import { checkOffline, clearOffline, enableOffline, supported } from "./registration";
import { describeFailure } from "@/core/diagnostics/operationError";

type Mode = "disabled" | "ready" | "damaged" | "unknown";
export function OfflineSettings({ strict }: { strict: boolean }) {
  const [mode, setMode] = useState<Mode>("unknown");
  const [busy, lock] = useState(false),
    [error, warn] = useState("");
  useEffect(() => {
    if (!supported()) return;
    let mounted = true;
    checkOffline().then(
      (value) => {
        if (mounted) setMode(value);
      },
      (e) => {
        if (mounted) warn(describeFailure(e));
      },
    );
    return () => {
      mounted = false;
    };
  }, []);
  async function run(operation: () => Promise<void>) {
    lock(true);
    warn("");
    try {
      await operation();
      setMode(await checkOffline());
    } catch (e) {
      warn(describeFailure(e) + " Verify the connection and deployment, then retry.");
      try {
        setMode(await checkOffline());
      } catch {
        setMode("unknown");
      }
    } finally {
      lock(false);
    }
  }
  const titles = {
    unknown: "Checking offline launch...",
    disabled: "Offline launch is off.",
    ready: "Offline launch is ready.",
    damaged: "The offline copy is missing or damaged.",
  };
  return (
    <section className="ws-ui ws-stack" aria-label="Offline launch">
      <h3>Offline launch</h3>
      <p>
        Keep just the app at this address. This cache does not store your projects, uploads or
        GitHub responses. Open the project page without a query string to launch offline.
      </p>
      {!supported() ? (
        <p>Offline launch requires HTTPS or localhost with service workers and cache access.</p>
      ) : (
        <>
          {error && <p role="alert">{error}</p>}
          <p role="status">
            {busy
              ? "Updating offline storage..."
              : mode === "unknown" && error
                ? "Unable to check the offline copy."
                : titles[mode]}
          </p>
          {strict && (
            <p>Disable Strict Local-Only Mode to install, update or repair the offline copy.</p>
          )}
          <div className="ws-actions">
            <button
              disabled={strict || busy || (!error && mode === "unknown")}
              onClick={() => !strict && run(enableOffline)}
            >
              {mode === "ready"
                ? "Update offline copy"
                : mode === "damaged"
                  ? "Repair offline copy"
                  : "Enable offline launch"}
            </button>
            {mode !== "disabled" && mode !== "unknown" && (
              <button
                disabled={busy}
                onClick={() => {
                  if (window.confirm("Remove the offline app? Saved projects will remain."))
                    void run(clearOffline);
                }}
              >
                Clear offline cache
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
}
