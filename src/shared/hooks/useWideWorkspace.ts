import { useSyncExternalStore } from "react";
// Match Tailwind's lg breakpoint. Render one instance of each labelled control.
const query = "(min-width: 64rem)";
function subscribe(change: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}
export function useWideWorkspace() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
