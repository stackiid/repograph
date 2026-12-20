import { header, icon, label, sample } from "./parts.mjs";
export function home(staging = false) {
  const destination = staging ? "./import/" : "#zip";
  return `${header('<a href="#example">How it works</a>', staging ? "./" : "#home")}
  <main class="home">
    <section class="lead">
      <div class="eyebrow"><span class="signal"></span>Codebase explorer</div>
      <h1>What depends<br><em>on this file?</em></h1>
      <p>Map a codebase, trace an import and inspect the exact line behind it. Analysis runs in your browser.</p>
      <a class="primary" href="${destination}">Reveal my code map ${icon("ArrowRight")}</a>
      <small>Next, choose a ZIP, public GitHub project or snapshot.</small>
    </section>
    <figure class="example" id="example" tabindex="-1">
      <figcaption>${icon("Map")} pulse-commerce-web <span class="chip">Demo</span></figcaption>
      <div class="mini field">
        <div class="file">${label("main.tsx")}</div><div class="importLine"><span>imports</span></div>
        <div class="file selected">${label("App.tsx")}</div>
      </div>
      <div class="proof"><div><code>src/main.tsx</code><span>Line 3</span></div>${sample}</div>
    </figure>
  </main>
  <footer class="public"><span>${icon("Lock")} Local analysis</span> <span>Built by Ubaid Ahmad</span></footer>`;
}
