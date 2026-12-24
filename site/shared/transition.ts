// Leave navigation native so modified clicks, browsing history and offline entries work.
const notice = document.querySelector<HTMLElement>("#opening-import");
let expire: number;
function hide() {
  clearTimeout(expire);
  if (notice) notice.hidden = true;
}
document.addEventListener("click", (event) => {
  if (
    !notice ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.shiftKey
  )
    return;
  const anchor = event.target instanceof Element ? event.target.closest("a") : null;
  if (
    !anchor ||
    anchor.target ||
    anchor.hasAttribute("download") ||
    anchor.origin !== location.origin ||
    anchor.protocol !== location.protocol ||
    (anchor.pathname === location.pathname && anchor.hash) ||
    !/(?:\/|\.html)$/.test(anchor.pathname)
  )
    return;
  clearTimeout(expire);
  const label = notice.lastElementChild!;
  label.textContent = /\/import\/(index\.html)?$/.test(anchor.pathname)
    ? "Opening Import"
    : "Opening page";
  notice.hidden = false;
  queueMicrotask(() => {
    if (event.defaultPrevented) hide();
  });
  expire = window.setTimeout(() => {
    label.textContent = "Still waiting. Click to return or press Escape.";
    notice.addEventListener("click", hide, { once: true });
  }, 12000);
});
window.addEventListener("pageshow", hide);
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") hide();
});
