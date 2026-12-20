import { wordmark, toggle, label, icon, sample } from "./parts.mjs";
const paths = [
  "main.tsx",
  "App.tsx",
  "components/layout/TopNav.tsx",
  "pages/CatalogPage.tsx",
  "pages/CheckoutPage.tsx",
  "pages/AdminAuditPage.tsx",
];
const rows = [
  ["main.tsx", "App.tsx", 3],
  ["App.tsx", "TopNav.tsx", 3],
  ["App.tsx", "CatalogPage.tsx", 4],
  ["App.tsx", "CheckoutPage.tsx", 5],
];
const tree = `<section class="tree"><h2>Explorer</h2><p>${icon("ChevronDown")} src</p>
  ${paths.map((path, index) => `<div class="${index === 1 ? "activeFile" : ""}">${label(path.split("/").at(-1))}</div>`).join("")}
  <p>${icon("Folder")} services</p><p>${icon("Folder")} styles</p></section>`;
const file = (name, kind, position) =>
  `<div class="file ${position}">${label(name)}<small>${kind}</small></div>`;
const graph = `<div class="field network" aria-label="Focused import graph with App.tsx selected" role="group">
      <span class="summary">${icon("Map")} Focused graph</span>
      <div class="branch">
        ${file("main.tsx", "Entry file", "origin")}
        <a href="#source" class="edge" aria-label="Inspect confirmed import from main.tsx to App.tsx, line 3"><span>imports</span></a>
        ${file("App.tsx", "Selected", "target selected")}
        <div class="fork"></div><div class="arm left"></div><div class="arm right"></div>
        ${file("TopNav.tsx", "Component", "child first")}
        ${file("CatalogPage.tsx", "Page", "child last")}
      </div>
      <span class="count">4 of 19 files shown</span>
    </div>`;
const proof = `<aside class="evidence"><h2>Evidence</h2><strong>App.tsx</strong>
    <div class="positive">${icon("CircleCheck")} Confirmed import</div>
    <div class="proof"><div><code>src/main.tsx</code><span>Line 3</span></div>${sample}</div>
    <a class="primary" href="#source">Open source ${icon("ArrowRight")}</a></aside>`;
const listing = `<section class="listing"><h2>Selected connections</h2>
   <table><thead><tr><th>From</th><th>Imports</th><th>Line</th></tr></thead><tbody>
   ${rows.map(([from, to, line], i) => `<tr><td>${i === 0 ? '<a href="#source">main.tsx</a>' : from}</td><td>${to}</td><td>${line}</td></tr>`).join("")}
   </tbody></table></section>`;
const source = `<section class="source"><a href="#map">${icon("ArrowLeft")} Back to graph</a>
   <h2>src/main.tsx</h2><p>Confirmed import of App.tsx on line 3</p>
   <div class="editor">${['import React from "react";', 'import ReactDOM from "react-dom/client";', sample, 'import "./styles/tokens.css";'].map((s, i) => `<div><span>${i + 1}</span><div>${s}</div></div>`).join("")}</div>
   </section>`;
export function workspace(state) {
  const tabs = { map: "Graph", files: "Files", table: "Table", source: "Source" };
  return `<div class="desk">
    <header><a href="#home" aria-label="RepoGraph home">${wordmark}</a>
      <code>pulse-commerce-web</code><span class="chip">Demo</span>
      <a class="command" href="#files">${icon("FolderOpen")} Browse project files</a>
      <div class="spacer"></div><button class="density" data-density-switch>Compact</button><a href="#zip" class="back">Import</a>${toggle}</header>
    <main><h1 class="sr">pulse-commerce-web dependency map</h1>
      <nav class="tabs" aria-label="Workspace">${Object.entries(tabs)
        .map(
          ([key, t]) => `<a href="#${key}" ${key === state ? 'aria-current="page"' : ""}>${t}</a>`,
        )
        .join("")}</nav>
      <div class="panes ${state}">${state === "files" ? tree : `<div class="explorer">${tree}</div>`}
      ${{ map: graph, files: listing, source, table: listing }[state]}${state === "source" ? "" : proof}</div>
    </main>
    <footer><span>${icon("CodeBranch")} 19 files</span><span>22 links</span><span>1 cycle</span><span class="spacer"></span><span class="status">Local analysis</span></footer>
  </div>`;
}
