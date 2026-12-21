import { icon } from "./icons.mjs";
export function article(label, title, summary, rows, aside = "") {
  return `<article class="wrap article">
 <div class="intro"><span class="kicker">${label}</span><h1>${title}</h1><p class="summary">${summary}</p></div>
 <div class="reading">
  <nav aria-label="On this page" class="contents"><strong>On this page</strong>
    ${rows.map(([id, heading]) => `<a href="#${id}">${heading}</a>`).join("")}${aside}
  </nav>
  <div class="body">${rows.map(([id, heading, text], i) => `<section id="${id}"><div class="section-no">${String(i + 1).padStart(2, "0")}</div><h2>${heading}</h2>${text}</section>`).join("")}</div>
 </div></article>`;
}
export const cta = (text, url) => `<a class="cta" href="${url}">${text} ${icon("ArrowRight")}</a>`;
