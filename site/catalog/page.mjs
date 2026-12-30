import { languages, python, scriptProfiles, otherProfiles } from "./records.ts";
import { signals, formats } from "./signals.mjs";
import { icon } from "../shared/icons.mjs";
const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
function mark({ glyph, badge }) {
  if (!glyph) return escape(badge);
  const [w, h, , , path] = glyph;
  return `<svg viewBox="0 0 ${w} ${h}" fill="currentColor"><path d="${path}"/></svg>`;
}
const groups = [
  [
    "languages",
    "Languages",
    "Listed in analyzer order. JSX and TSX share the JavaScript and TypeScript profiles. Try lang:python in Explorer to focus on Python files.",
    "Files and extensions",
    languages,
  ],
  [
    "py-frameworks",
    "Python frameworks",
    "Match imports and supported calls, decorators or classes. Use the tech filter in Explorer to find matching files. Declared dependencies are shown separately from API use.",
    "Package or module",
    python.filter((p) => p.kind === "framework"),
  ],
  [
    "py-libraries",
    "Python libraries",
    "Search by distribution or module, including Pillow and PIL. A local module can take precedence over an external package. Dynamic loads may have no static evidence.",
    "Package or module",
    python.filter((p) => p.kind === "library"),
  ],
  [
    "js-frameworks",
    "JS frameworks",
    "JavaScript and TypeScript share these profiles. Vue and Svelte script blocks and Astro frontmatter preserve line numbers. Template expressions and generated code can be missed.",
    "npm package or import",
    scriptProfiles.filter((p) => p.kind === "framework"),
  ],
  [
    "js-libraries",
    "JS libraries",
    "Find a library by package, product or filter. Declarations, type-only references and API use are distinct. A lock entry alone can be transitive.",
    "npm package or import",
    scriptProfiles.filter((p) => p.kind === "library"),
  ],
  [
    "other-tech",
    "Other languages",
    "Explore 30 frameworks and libraries across 12 more languages. Java and Kotlin can share JVM packages. A system framework such as SwiftUI needs no dependency manifest. Computed imports and generated build settings can leave gaps.",
    "Package, header or module",
    otherProfiles,
  ],
  [
    "frameworks",
    "API patterns",
    "These checks look for particular JavaScript and TypeScript patterns. A package name alone cannot establish how a project uses a library.",
    "Package or entry point",
    signals,
  ],
  [
    "formats",
    "Other support",
    "In Review changes, two maps show architectural differences. Direct symbol tracing works for supported JavaScript, TypeScript, Python, Java and Go constructs. Other files can have only file-level evidence or metadata. A patch alone can narrow scope. They are separate from the language count.",
    "Examples",
    formats,
  ],
];
function row(entry, i) {
  const lang = !Array.isArray(entry);
  const [name, files, note] = lang
    ? [entry.name, entry.formats.join(" · "), entry.description]
    : entry;
  return `<tr role="row"><th role="rowheader" scope="row"><div><small>${String(entry.order ?? i + 1).padStart(entry.order ? 3 : 2, "0")}</small>${lang ? `<b aria-hidden="true">${mark(entry)}</b>` : ""}<span>${escape(name)}${lang ? `<code>${entry.kind ? "tech" : "lang"}:${entry.id}</code>` : ""}</span></div></th><td role="cell">${escape(files)}</td><td role="cell">${lang ? `<strong>${entry.engine}</strong> ` : ""}${escape(note)}</td></tr>`;
}
function table([id, title, info, heading, items]) {
  return `<section id="${id}" aria-labelledby="name-${id}"><h2 id="name-${id}">${title} <small>${items.length}</small></h2><p>${info}</p><table role="table" aria-labelledby="name-${id}"><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Name</th><th role="columnheader" scope="col">${heading}</th><th role="columnheader" scope="col">What to expect</th></tr></thead><tbody role="rowgroup">${items.map(row).join("")}</tbody></table><a class="back-top" href="#catalog-search">${icon("ArrowUp")} Back to search</a></section>`;
}
export default (link) => `<div class="wrap catalog">
 <div class="catalog-intro"><div><span class="kicker">Analysis reference</span><h1>What RepoGraph can read</h1>
 <p>Explore 70 languages and 120 technologies. Search for a file extension, package or API, then use the matching filter in Explorer.</p></div>
 <aside><h2>${icon("CodeBranch")} One extension, two languages</h2><p>Try <code>.v</code>. A module declaration can point to Verilog. Without that evidence, the file defaults to V.</p></aside></div>
 <div class="find" id="catalog-search" tabindex="-1" hidden>
 <div class="field">${icon("MagnifyingGlass")}<input id="lookup" aria-label="Search coverage" placeholder="Search names, extensions or APIs" autocomplete="off" spellcheck="false"><button type="button" id="erase" aria-label="Clear search" hidden>${icon("Xmark")}</button></div>
 <div class="categories" role="group" aria-label="Filter coverage"><button type="button" aria-pressed="true" data-scope="all">All</button>${groups.map(([id, title, , , items]) => `<button type="button" aria-pressed="false" data-scope="${id}">${id === "frameworks" ? '<span class="wide-label">API patterns</span><span class="short-label">API patterns</span>' : title} <small>${items.length}</small></button>`).join("")}</div>
 <span role="status" id="matches"></span></div>
 <div id="no-match" hidden><h2>No matching entries</h2><p>Try a filename such as CMakeLists.txt or a package such as pinia.</p><button type="button" id="reset">Reset search and filters</button></div>
 ${groups.map(table).join("")}
 <div class="catalog-end"><h2>Check the evidence</h2><p>Select a file, inspect a relationship and open the source line. If a link is missing, review Diagnostics for unresolved paths or skipped files.</p><a href="${link("guide")}">Read the import guide ${icon("ArrowRight")}</a></div></div>`;
