// Design frames only. No file, repository or analytics access.
const root = document.documentElement;
const scheme = matchMedia("(prefers-color-scheme: dark)");
let manual = false;
function followDevice() {
  if (!manual) root.dataset.theme = scheme.matches ? "dark" : "light";
}
followDevice();
scheme.addEventListener("change", followDevice);
for (const button of document.querySelectorAll("[data-mode]"))
  button.onclick = () => {
    manual = true;
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
  };
for (const button of document.querySelectorAll("[data-density-switch]"))
  button.onclick = () => {
    const compact = root.dataset.density !== "compact";
    root.dataset.density = compact ? "compact" : "comfortable";
    for (const other of document.querySelectorAll("[data-density-switch]"))
      other.textContent = compact ? "Comfortable" : "Compact";
  };
function show(move) {
  const key = location.hash.slice(1);
  const frames = [...document.querySelectorAll("[data-screen]")];
  const frame = frames.find((node) => node.dataset.screen === key) || frames[0];
  for (const node of frames) node.hidden = node !== frame;
  document.title = frame.dataset.title + " | RepoGraph design preview";
  if (key === "example") {
    const example = document.getElementById(key);
    example.focus();
    example.scrollIntoView({ block: "center" });
  } else if (move) {
    const main = frame.querySelector("main");
    main.tabIndex = -1;
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}
addEventListener("hashchange", () => show(true));
addEventListener("keydown", (event) => {
  if (event.key === "Escape" && location.hash === "#source") location.hash = "#map";
});
show(false);
