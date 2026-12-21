import { identity } from "../settings.mjs";
import { cta } from "../shared/article.mjs";
export default (link) => `<article class="wrap prose">
 <span class="kicker">About the developer</span><h1>Ubaid Ahmad</h1>
 <p class="summary">Full-stack MERN developer and UI/UX designer based in Swabi, Pakistan.</p>
 <p>I study Computer Science at the University of Swabi. I built RepoGraph to help developers understand a project by following the connections between its files.</p>
 ${cta("View Ubaid's portfolio", identity.portfolio)}
 <h2>More of my work</h2><p><strong>Study Station</strong> helps students search for learning resources. <strong>Cashew</strong> is a personal expense tracker that keeps records in the browser. Both projects shaped my interest in making information easier to find and understand.</p>
 <h2>Credits</h2>
 <p>Obsidian’s graph view inspired the <a href="${link("story")}">original idea</a>. RepoGraph is an independent project. The workspace uses React, React Flow, Babel, Lezer, JSZip and Motion.</p>
 <p>The interface uses <a href="${link("home")}notices/inter.txt">Inter</a>, <a href="${link("home")}notices/jetbrains-mono.txt">JetBrains Mono</a>, <a href="${link("home")}notices/fontawesome.txt">Font Awesome Free</a> and Google <a href="${link("home")}notices/material.txt">Material Symbols</a>.</p>
 <p><a href="${identity.repository}" rel="noreferrer">View source</a> or <a href="${link("contact")}">contact me</a> about a project, problem or permission request.</p>
 </article>`;
