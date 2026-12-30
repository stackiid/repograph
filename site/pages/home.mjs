import { icon } from "../shared/icons.mjs";
import { cta } from "../shared/article.mjs";
import { walkthrough } from "./walkthrough.mjs";
import { questions } from "./questions.mjs";
import { example } from "./example.mjs";
export default function home(link) {
  return `<div class="wrap hero">
  <section class="pitch">
   <span class="kicker">Codebase explorer</span>
   <h1>What depends <em>on this file?</em></h1>
   <p>Turn a codebase into an interactive map. Trace an import to its source, compare two revisions and see which tests to read before changing a file.</p>
   ${cta("Reveal my code map", link("import"))}
   <small>${icon("Lock")}Local ZIP analysis stays in your browser.</small>
  </section>
  ${example()}
 </div>
 <section class="wrap trail"><h2>From a file to its dependencies</h2>
 <div>${[
   [
     "FolderOpen",
     "Open a project",
     "Choose a ZIP, a public GitHub repository or a RepoGraph snapshot.",
   ],
   [
     "Map",
     "Follow the imports",
     "Select a file to see what it imports and which files depend on it.",
   ],
   [
     "Code",
     "Check the source",
     "Open the linked line to confirm the relationship before changing code.",
   ],
 ]
   .map(([ico, title, desc]) => `<article>${icon(ico)}<h3>${title}</h3><p>${desc}</p></article>`)
   .join("")}</div>
 <a class="quiet" href="${link("guide")}">Read the import guide ${icon("ArrowRight")}</a></section>
 ${walkthrough(link)}
 ${questions(link)}`;
}
