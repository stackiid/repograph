import { icon } from "../shared/icons.mjs";
function sketch(from, to, symbol, label) {
  return `<figure class="sketch"><figcaption>${label}</figcaption><div><span>${icon(symbol)}${from}</span><i></i><span>${icon(symbol)}${to}</span></div></figure>`;
}
export default (link) => `<article class="wrap prose">
 <span class="kicker">Origin story</span>
 <h1>What if those dots were files?</h1>
 <p class="byline">By <a href="${link("about")}">Ubaid Ahmad</a>, creator of RepoGraph</p>
 <p>One of my favorite things about <a href="https://obsidian.md/" rel="noreferrer">Obsidian</a> is the moment I zoom out. The notes I've written separately become a network of ideas. I can follow a line from one thought to another and see how they fit together.</p>
 <p>One day, looking at that graph, I wondered what it would look like if the dots were files and the lines were imports.</p>
 <div class="diptych">${sketch("Notes", "Ideas", "FileLines", "A note links to an idea")}${sketch("main.tsx", "App.tsx", "FileCode", "One file imports another")}</div>
 <p>A folder tree can tell me where a file lives. When I'm reviewing a change, I have a different question.</p>
 <blockquote>What else depends on this file?</blockquote>
 <p>I went looking for a tool that would give me that same view of a codebase. I couldn't find one that felt like the map I had in mind, so I decided to build it.</p>
 <p>That became RepoGraph. Pick a file, follow a connection, and open the line of code behind it. My hope is that the next time you step into an unfamiliar project, you'll know where to look first.</p>
 <a class="quiet" href="${link("how-it-works")}">How I built RepoGraph ${icon("ArrowRight")}</a>
 </article>`;
