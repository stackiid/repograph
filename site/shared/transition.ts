// Keep native navigation, modified clicks, Back and downloads intact.
const notice = document.querySelector<HTMLElement>("#opening-import");
let reveal: number, expire: number;
function hide() {
  clearTimeout(reveal);
  clearTimeout(expire);
  if (notice) notice.hidden = true;
}
document.addEventListener("click", (event) => {
  hide();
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
    !/\/import\/(index\.html)?$/.test(anchor.pathname)
  )
    return;
  reveal = window.setTimeout(() => {
    if (!event.defaultPrevented) notice.hidden = false;
  }, 150);
  expire = window.setTimeout(hide, 30000);
});
window.addEventListener("pagehide", hide);
window.addEventListener("pageshow", hide);
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") hide();
});
