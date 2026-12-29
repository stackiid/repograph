import { changeTheme } from "../../src/shared/theme/changeTheme";

// The public shell never opens a project store or enumerates local keys.
(() => {
  const root = document.documentElement;
  const media = matchMedia("(prefers-color-scheme: dark)");
  const pref = "repograph_preferences_v1";
  let choice = "system";
  function sync() {
    try {
      const stored = JSON.parse(localStorage.getItem(pref) || "{}");
      const setting = stored?.display?.color ?? stored?.theme;
      choice = ["light", "dark"].includes(setting) ? setting : "system";
      root.dataset.motion =
        stored?.motionPref === "reduced"
          ? "reduced"
          : stored?.motionPref === "full"
            ? "full"
            : "system";
      root.dataset.size = ["large", "larger"].includes(stored?.display?.size)
        ? stored.display.size
        : "normal";
    } catch {
      choice = "system";
    }
    paint();
  }
  function paint() {
    root.dataset.mode = choice;
    changeTheme(choice === "system" ? (media.matches ? "dark" : "light") : choice);
    document
      .querySelectorAll<HTMLInputElement>("#themes input")
      .forEach((el) => (el.checked = el.value === choice));
  }
  sync();
  media.addEventListener("change", paint);
  window.addEventListener("pageshow", sync);
  window.addEventListener("storage", (e) => {
    if (!e.key || e.key === pref) sync();
  });
  document.addEventListener("DOMContentLoaded", () => {
    paint();
    document.getElementById("themes")!.addEventListener("change", (e) => {
      const input = e.target as HTMLInputElement;
      if (!["light", "dark", "system"].includes(input.value)) return;
      choice = input.value;
      paint();
      try {
        const current = JSON.parse(localStorage.getItem(pref) || "{}");
        if (!current || typeof current !== "object" || Array.isArray(current)) return;
        current.display = { ...current.display, color: choice };
        localStorage.setItem(pref, JSON.stringify(current));
      } catch {
        /* Continue with the selected theme for this page. */
      }
    });
  });
})();
