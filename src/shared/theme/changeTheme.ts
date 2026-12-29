// Shared by the static pages and editor. Keep the latest request authoritative
// even if a second choice arrives before a snapshot has been painted.
let revision = 0;
let current: ViewTransition | undefined;
let timer: number | undefined;

export function changeTheme(theme: string) {
  const root = document.documentElement;
  const token = ++revision;
  current?.skipTransition();
  current = undefined;
  window.clearTimeout(timer);
  delete root.dataset.colorFade;
  if (root.dataset.theme === theme) return;

  const apply = () => {
    if (revision === token) root.dataset.theme = theme;
  };
  const animate =
    root.dataset.theme &&
    document.visibilityState === "visible" &&
    root.dataset.motion !== "reduced" &&
    (root.dataset.motion === "full" || !matchMedia("(prefers-reduced-motion: reduce)").matches);
  if (!animate) return apply();

  if (typeof document.startViewTransition === "function") {
    try {
      const transition = document.startViewTransition(apply);
      current = transition;
      // Snapshot capture may be skipped on low-memory devices or background tabs.
      void transition.ready.catch(() => {});
      void transition.finished.catch(apply).finally(() => {
        if (current === transition) current = undefined;
      });
      return;
    } catch {
      // Use the same short color fade as browsers without snapshot support.
    }
  }
  root.dataset.colorFade = "true";
  apply();
  timer = window.setTimeout(() => delete root.dataset.colorFade, 360);
}
