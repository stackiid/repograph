import { useEffect, useRef, useState } from "react";
import type { Directory } from "@/core/archive/folder";

interface Observer {
  observe: (root: Directory, options: { recursive: true }) => Promise<void>;
  disconnect: () => void;
}
type Platform = Window & { FileSystemObserver?: new (cb: () => void) => Observer };

// Keep at most one foreground verification in flight. Notifications are hints, not a file log.
export function useFollow(
  root: Directory | undefined,
  enabled: boolean,
  check: () => Promise<boolean>,
  stop: () => void,
) {
  const [status, set] = useState("");
  const latest = useRef({ check, stop });
  latest.current = { check, stop };
  useEffect(() => {
    if (!root || !enabled) return;
    let off = false,
      timer = 0,
      observer: Observer | undefined,
      running = false,
      pending = false,
      delay = 5000;
    function pause() {
      if (document.hidden) {
        cleanup();
        latest.current.stop();
      }
    }
    function cleanup() {
      off = true;
      observer?.disconnect();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", pause);
    }
    function schedule(ms: number) {
      if (off || document.hidden) return;
      clearTimeout(timer);
      timer = window.setTimeout(() => void run(), ms);
    }
    async function run() {
      if (off || document.hidden) return;
      if (running) {
        pending = true;
        return;
      }
      running = true;
      try {
        const changed = await latest.current.check();
        delay = changed ? 5000 : Math.min(60000, delay * 2);
      } finally {
        running = false;
        schedule(pending ? 450 : observer ? 60000 : delay);
        pending = false;
      }
    }
    function polling() {
      observer?.disconnect();
      observer = undefined;
      if (!off) {
        set("Foreground checks · 5 to 60 s");
        schedule(delay);
      }
    }
    document.addEventListener("visibilitychange", pause);
    if (document.hidden) {
      pause();
      return cleanup;
    }
    const Watch = (window as Platform).FileSystemObserver;
    if (Watch) {
      try {
        observer = new Watch(() => schedule(450));
        const watcher = observer;
        void observer
          .observe(root, { recursive: true })
          .then(() => {
            if (off) {
              watcher.disconnect();
              return;
            }
            set("Observing · verified in foreground");
            schedule(5000);
          })
          .catch(polling);
      } catch {
        polling();
      }
    } else polling();
    return cleanup;
  }, [enabled, root]);
  return enabled ? status : "";
}
