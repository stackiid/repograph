export function coverageURL() {
  return typeof location !== "undefined" && location.protocol === "file:"
    ? "../coverage/index.html"
    : "../coverage/";
}
