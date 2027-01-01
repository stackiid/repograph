import { identity } from "../settings.mjs";
import { cta } from "../shared/article.mjs";
export default (link) => `<article class="wrap prose">
 <span class="kicker">About the developer</span><h1>Ubaid Ahmad</h1>
 <p class="summary">Full-stack MERN developer and UI/UX designer based in Swabi, Pakistan.</p>
 <p>I study Computer Science at the University of Swabi. I built RepoGraph to help developers understand a project by following the connections between its files.</p>
 ${cta("View Ubaid's portfolio", identity.portfolio)}
 <h2>More of my work</h2>
 <p>Three other projects started with a file or a task I wanted to keep in the browser.</p>
 <ul>
 <li><a href="https://warecon.netlify.app/" rel="noreferrer">WhatsApp Chat Reconstructor</a> opens a WhatsApp ZIP or text export in conversation order. Search for a message, find its attachments and save a selected excerpt.</li>
 <li><a href="https://chromafold-studio.vercel.app/" rel="noreferrer">Chromafold</a> lets you build a gradient, add type and images, then export a poster or take the gradient into CSS.</li>
 <li><a href="https://aegiskeygen.vercel.app/" rel="noreferrer">AegisKey</a> generates passwords, passphrases and PINs. Choose the characters a site accepts and check a sample for familiar patterns.</li>
 </ul>
 <h2>Credits</h2>
 <p>Obsidian’s graph view inspired the <a href="${link("story")}">original idea</a>. RepoGraph is an independent project. The workspace uses React, React Flow, Babel, Lezer, JSZip and Motion.</p>
 <p>The interface uses <a href="${link("home")}notices/inter.txt">Inter</a>, <a href="${link("home")}notices/jetbrains-mono.txt">JetBrains Mono</a> and <a href="${link("home")}notices/fontawesome.txt">Font Awesome Free</a>.</p>
 <p><a href="${identity.repository}" rel="noreferrer">View source</a> or <a href="${link("contact")}">contact me</a> about a project, problem or permission request.</p>
 </article>`;
