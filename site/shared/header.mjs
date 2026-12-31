import { icon, mark } from "./icons.mjs";
export const brand = `<span class="brand">${mark}RepoGraph</span>`;
export function header(key, link) {
  const nav = [
    ...(key==="home"?[]:[["home","Home"]]),
    ["guide", "Guide"],
    ["coverage", "Coverage"],
    ["how-it-works", "How it works"],
    ["story", "Story"],
    ["about", "About"],
    ["contact", "Contact"],
  ];
  return `<a class="skip" href="#main">Skip to content</a>
 <header class="mast"><div class="wrap mast-inner">
  <a class="brandlink" aria-label="RepoGraph home" href="${link("home")}">${brand}</a>
  <nav class="toplinks" aria-label="Main navigation" id="main-navigation">${nav.map(([item, label]) => `<a ${key === item ? 'aria-current="page"' : ""} href="${link(item)}">${label}</a>`).join("")}</nav>
  <div class="mast-end">
  <button id="theme-control" type="button" aria-label="Theme" aria-expanded="false" aria-controls="themes">
    ${icon("Sun")}${icon("Moon")}<span class="vh">Theme</span>
  </button>
  <fieldset id="themes" hidden><legend class="vh">Choose a color theme</legend>
   ${[
     ["system", "Desktop", "System"],
     ["light", "Sun", "Light"],
     ["dark", "Moon", "Dark"],
   ]
     .map(
       ([mode, ico, label]) =>
         `<label>${icon(ico)}${label}<input type="radio" name="theme" value="${mode}"></label>`,
     )
     .join("")}
  </fieldset>
  <button class="toggle" id="toggle" type="button" aria-expanded="false" aria-controls="main-navigation" aria-label="Menu">${icon("Bars")}${icon("Xmark")}</button>
  </div>
 </div></header>`;
}
