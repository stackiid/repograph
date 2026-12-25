// The optional integration has no network transport. A provider, policy revision,
// receiver and CSP change require a separate reviewed release.
export const consentKey = "repograph_optional_v1";
const prefs = "repograph_preferences_v1";
const publicRoutes = [
  "home",
  "guide",
  "about",
  "story",
  "how-it-works",
  "privacy",
  "terms",
  "permissions",
  "contact",
] as const;
type Page = (typeof publicRoutes)[number];
type Sink = (event: { page: Page; action: "view" | "reveal" }) => void;
type Decision = "accept" | "reject";
function route() {
  return publicRoutes.find((page) => page === document.body.dataset.page);
}
function state() {
  try {
    const settings = JSON.parse(localStorage.getItem(prefs) ?? "{}");
    if (
      !settings ||
      typeof settings !== "object" ||
      Array.isArray(settings) ||
      settings.localOnlyMode
    )
      return "blocked";
    const value = JSON.parse(localStorage.getItem(consentKey) ?? "null");
    if (value?.version === 1 && (value.choice === "accept" || value.choice === "reject"))
      return value.choice as Decision;
    return "undecided";
  } catch {
    return "blocked";
  }
}
export function connectOptional(sink: Sink | null) {
  const page = route();
  if (!sink || !page) return;
  const manage = document.createElement("button"),
    panel = document.createElement("section");
  manage.type = "button";
  manage.className = "consent-manage";
  manage.textContent = "Manage choices";
  manage.setAttribute("aria-controls", "optional-choices");
  panel.id = "optional-choices";
  panel.setAttribute("aria-label", "Optional analytics");
  panel.className = "consent-panel";
  const title = document.createElement("strong");
  title.textContent = "Help improve public pages";
  const text = document.createElement("p");
  text.textContent =
    "Allow counts of page visits and clicks on Reveal my code map? Import and the workspace stay private. ";
  const info = document
    .querySelector<HTMLAnchorElement>('footer a[href*="privacy"]')
    ?.cloneNode(true);
  if (info) text.append(info);
  const buttons = document.createElement("div");
  panel.append(title, text, buttons);
  document.querySelector("footer .signature")?.append(manage);
  document.body.append(panel);
  let manual = false,
    deny = false;
  function sync() {
    const choice = state();
    const blocked = choice === "blocked" || !navigator.onLine;
    manage.hidden = blocked;
    panel.hidden = blocked || (!manual && choice !== "undecided");
    manage.setAttribute("aria-expanded", String(!panel.hidden));
    for (const b of buttons.querySelectorAll("button"))
      b.setAttribute("aria-pressed", String(b.value === choice));
  }
  function emit(action: "view" | "reveal") {
    if (deny || !navigator.onLine || state() !== "accept" || route() !== page) return;
    sink?.({ page: page!, action });
  }
  function close() {
    manual = false;
    sync();
    if (panel.hidden) manage.focus({ preventScroll: true });
  }
  function decide(choice: Decision) {
    deny = true;
    try {
      localStorage.setItem(consentKey, JSON.stringify({ version: 1, choice }));
      deny = choice !== "accept";
    } catch {
      try {
        localStorage.removeItem(consentKey);
      } catch {
        /* Stay disabled in memory. */
      }
      title.textContent = "Optional analytics are off. The browser could not save your choice.";
      return;
    }
    close();
  }
  for (const choice of ["accept", "reject"] as const) {
    const button = document.createElement("button");
    button.type = "button";
    button.value = choice;
    button.textContent = choice === "accept" ? "Accept optional" : "Reject optional";
    button.onclick = () => decide(choice);
    buttons.append(button);
  }
  manage.onclick = () => {
    manual = true;
    sync();
    buttons.querySelector("button")?.focus();
  };
  panel.onkeydown = (e) => {
    if (e.key === "Escape" && manual) close();
  };
  window.addEventListener("storage", () => {
    manual = false;
    sync();
  });
  for (const event of ["pageshow", "online", "offline"]) window.addEventListener(event, sync);
  sync();
  emit("view");
  if (page === "home")
    document.querySelector(".hero .cta")?.addEventListener("click", () => emit("reveal"));
}
