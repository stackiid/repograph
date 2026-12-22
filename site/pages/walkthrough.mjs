import { icon } from "../shared/icons.mjs";
const imports = [
  ["TopNav", "@/components/layout/TopNav"],
  ["CatalogPage", "./pages/CatalogPage"],
  ["CheckoutPage", "./pages/CheckoutPage"],
];
export function walkthrough(link) {
  return (
    `<section class="route-story" aria-labelledby="route-title"><div class="wrap route-grid">
 <div class="trail-code">
 <div class="file-bar">` +
    icon("FileCode") +
    ` src/App.tsx <span>Pulse Commerce</span></div>
 <div class="excerpt">` +
    imports
      .map(
        ([name, source], i) =>
          `<div class="statement"><span>` +
          (i + 3) +
          `</span><code><b>import</b> { ` +
          name +
          ` } <b>from</b> <i>"` +
          source +
          `"</i>;</code></div>`,
      )
      .join("") +
    `</div>
 <ol class="route-steps" aria-label="Import path"><li>main.tsx</li><li>` +
    icon("ArrowRight") +
    ` App.tsx</li><li>` +
    icon("ArrowRight") +
    ` TopNav.tsx</li></ol></div>
 <div><span class="kicker">Change impact</span>
 <h2 id="route-title">Before you change the navigation</h2>
 <p>Line 3 shows that <code>App.tsx</code> imports <code>TopNav</code>. Follow the path back one more step and you’ll find <code>main.tsx</code>, the entry point that loads the app.</p>
 <p>If you rename the component, check the import and its use in <code>App.tsx</code>. Then test the pages that share that navigation. A dependency path tells you where to look. Tests tell you what broke.</p>
 <a class="quiet" href="` +
    link("how-it-works") +
    `">How the map is built ` +
    icon("ArrowRight") +
    `</a></div>
 </div></section>`
  );
}
