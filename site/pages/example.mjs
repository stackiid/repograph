import { icon } from "../shared/icons.mjs";
export const rows = [
  ["main.tsx", "App.tsx", "App", "./App", 3],
  ["App.tsx", "TopNav.tsx", "TopNav", "@/components/layout/TopNav", 3],
  ["App.tsx", "CatalogPage.tsx", "CatalogPage", "./pages/CatalogPage", 4],
  ["App.tsx", "CheckoutPage.tsx", "CheckoutPage", "./pages/CheckoutPage", 5],
];
function branches() {
  return `<svg class="branches" aria-hidden="true" viewBox="0 0 540 250" preserveAspectRatio="none">
 <g fill="none" stroke="currentColor" stroke-width="1.5">
 <path d="M-12 29Q35 31 47 63T121 93 M47 63L94 -12 M121 93 Q90 150 50 149T-20 173 M50 149L61 219L120 260 M405 163 Q474 172 484 189T556 214 M484 189L465 257 M405 163C480 157 426 87 490 84L555 64 M490 84L462 16L387 -9 M462 16L530 -3 M405 163L389 211L290 265 M389 211L415 252"/>
 </g>
 ${[
   [47, 63, 6],
   [50, 149, 4],
   [61, 219, 7],
   [484, 189, 6],
   [490, 84, 8],
   [462, 16, 4],
   [389, 211, 6],
 ]
   .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor"/>`)
   .join("")}
 </svg>`;
}
export function example() {
  return `<figure class="sample" aria-label="Pulse Commerce demo">
  <figcaption>${icon("Map")}<span>pulse-commerce-web</span><b>Demo</b></figcaption>
  <div class="sample-body" aria-live="polite" aria-atomic="true">
  ${rows
    .map(
      ([from, to, symbol, path, line], i) => `<div data-example="${i}" ${i ? "hidden" : ""}>
    <div class="diagram">${branches()}
     <span class="node start">${icon("FileCode")}${from}</span>
     <span class="connection"><svg viewBox="0 0 138 86" aria-hidden="true" preserveAspectRatio="none"><path pathLength="1" d="M0 2 C88 2 51 84 138 84" fill="none" vector-effect="non-scaling-stroke"/></svg><b>imports</b></span>
     <span class="node end">${icon("FileCode")}${to}</span>
    </div>
    <div class="proof"><div class="path">${icon("Code")}src/${from}<span>Line ${line}</span></div>
     <code><span>import</span> { ${symbol} } <span>from</span> <em>"${path}"</em>;</code>
    </div>
  </div>`,
    )
    .join("")}</div>
  <div class="steps" hidden><span>Demo connection <b id="count">1</b> / 4</span>
   <button id="previous" aria-label="Previous connection">${icon("ArrowLeft")}</button>
   <button id="next" aria-label="Next connection">${icon("ArrowRight")}</button>
  </div>
 </figure>`;
}
