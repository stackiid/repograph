import * as icons from "@fortawesome/free-solid-svg-icons";
import { readFileSync } from "node:fs";
export const read = (path) => readFileSync(path, "utf8");
export const brand = (name) => read("src/shared/brand/assets/" + name);
export const image = (name) =>
  "data:image/svg+xml;base64," + Buffer.from(brand(name)).toString("base64");
export const wordmark = `<span class="rg-wordmark"><img alt="" width="34" height="34" src="${image("master.svg")}">RepoGraph</span>`;
export function icon(name) {
  if (name === "Map")
    return brand("account_tree.svg").replace(
      "<svg ",
      '<svg aria-hidden="true" class="ico" fill="currentColor" ',
    );
  const [w, h, , , d] = icons["fa" + name].icon;
  return `<svg aria-hidden="true" class="ico" viewBox="0 0 ${w} ${h}" fill="currentColor"><path d="${d}"/></svg>`;
}
export const toggle = `<button type="button" data-mode aria-label="Change theme" title="Change theme">${icon("Moon")}${icon("Sun")}</button>`;
export const label = (name, kind = "TSX") => `<b class="filetype">${kind}</b><code>${name}</code>`;
export const sample = `<code class="snippet"><span>import</span> { App } <span>from</span> <i>"./App"</i>;</code>`;
export const header = (other = "", link = "#home") =>
  `<header class="mast"><a href="${link}" aria-label="RepoGraph home">${wordmark}</a><nav>${other}${toggle}</nav></header>`;
