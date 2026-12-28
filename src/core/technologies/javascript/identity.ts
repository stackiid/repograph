// Keep legacy framework facts (route, provider, store, service) independent of
// the canonical inventory. Only an actual package reference identifies the product.
export const legacyProducts = new Map([
  ["react", "react"],
  ["react-router", "react-router"],
  ["react-router-dom", "react-router"],
  ["next", "next"],
  ["vue", "vue"],
  ["vue-router", "vue-router"],
  ["pinia", "pinia"],
  ["@angular/core", "angular"],
  ["@angular/router", "angular"],
  ["svelte", "svelte"],
  ["@reduxjs/toolkit", "redux-toolkit"],
  ["react-redux", "react-redux"],
]);
export function packageRoot(spec: string) {
  if (
    !spec ||
    spec.length > 1024 ||
    spec.startsWith(".") ||
    spec.startsWith("/") ||
    spec.includes(":")
  )
    return "";
  const parts = spec.split("/", 2);
  return spec.startsWith("@") ? (parts.length === 2 ? parts.join("/") : "") : parts[0];
}
