const trigger = document.getElementById("toggle")!,
  menu = document.getElementById("main-navigation")!;
const theme = document.getElementById("theme-control")!,
  themes = document.getElementById("themes")!;
function expand(button: HTMLElement, value: boolean) {
  button.setAttribute("aria-expanded", String(value));
  if (button === trigger) menu.classList.toggle("show", value);
  else themes.hidden = !value;
}
for (const [button, panel] of [
  [trigger, menu],
  [theme, themes],
]) {
  const active = () => button.getAttribute("aria-expanded") === "true";
  button.addEventListener("click", () => {
    const opening = !active();
    expand(button, opening);
    if (opening)
      panel.querySelector<HTMLElement>("a,input:checked")?.focus({ preventScroll: true });
  });
  function outside(event: Event) {
    if (
      active() &&
      event.target instanceof Node &&
      !button.contains(event.target) &&
      !panel.contains(event.target)
    )
      expand(button, false);
  }
  document.addEventListener("pointerdown", outside);
  document.addEventListener("focusin", outside);
  document.addEventListener("keydown", (e) => {
    if (active() && e.key === "Escape") {
      e.preventDefault();
      expand(button, false);
      button.focus();
    }
  });
  panel.addEventListener("click", (e) => {
    if (e.target instanceof HTMLAnchorElement) expand(button, false);
    if (e.target instanceof HTMLInputElement && e.detail > 0) {
      expand(button, false);
      button.focus();
    }
  });
}
const narrow = matchMedia("(max-width: 960px)");
narrow.addEventListener("change", () => expand(trigger, false));
// A nested 404 uses a deployment base. Keep its skip link on this document.
if (document.body.dataset.page === "missing") {
  const skip = document.querySelector<HTMLAnchorElement>(".skip")!;
  const target = new URL(location.href);
  target.hash = "main";
  skip.href = target.href;
  skip.addEventListener("click", (e) => {
    e.preventDefault();
    document.querySelector("main")!.focus();
  });
}
if (location.protocol === "file:") {
  for (const a of document.querySelectorAll<HTMLAnchorElement>("a[href]")) {
    if (a.protocol === "file:" && a.pathname.endsWith("/")) a.pathname += "index.html";
  }
}
