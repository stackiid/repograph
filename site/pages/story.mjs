import { icon } from "../shared/icons.mjs";
function sketch(from, to, symbol, label) {
  return `<figure class="sketch"><figcaption>${label}</figcaption><div><span>${icon(symbol)}${from}</span><i></i><span>${icon(symbol)}${to}</span></div></figure>`;
}
export default (link) => `<article class="wrap prose">
 <span class="kicker">Origin story</span>
 <h1>What if those dots were files?</h1>
 <p class="byline">By <a href="${link("about")}">Ubaid Ahmad</a>, creator of RepoGraph</p>
 <p>I use <a href="https://obsidian.md/" rel="noreferrer">Obsidian</a> to take notes. Sometimes the most useful thing I can do with a note is zoom out. A line leads me to something I wrote for a different reason, weeks earlier. I might never have thought to search for it.</p>
 <p>One day I looked at those dots and thought about the files in my editor. I already had a tree that told me where every file lived. What I wanted to see was which files would lead me to one another.</p>
 <div class="diptych">${sketch("Notes", "Ideas", "FileLines", "A note links to an idea")}${sketch("main.tsx", "App.tsx", "FileCode", "One file imports another")}</div>
 <p>Imagine changing the way a shopping cart calculates a total. The pricing code sits in a services folder. A hook uses it. A checkout page uses the hook. So does a small counter in the navigation bar, several folders away. The counter is the part I would be most likely to miss.</p>
 <blockquote>What else depends on this file?</blockquote>
 <p>I went looking for a code map I could use as naturally as the graph of my notes. I couldn’t find the experience I had in mind, so I started building it.</p>
 <h2>A reason for every arrow</h2>
 <p>Obsidian gave me the idea at the heart of the engine. Keep the connections alongside the things they connect. In a codebase the developer has already written many of those links as imports. If the engine can resolve an import, it can keep the line that led it there. If the target is unclear, I want to see that uncertainty too.</p>
 <p>That left a design question. Where do you put the code when someone follows a line? I took a cue from <a href="https://code.visualstudio.com/" rel="noreferrer">Visual Studio Code</a>. Keep the file explorer within reach, put the work in the middle and give the details their own pane. In RepoGraph the map takes the editor’s usual place. Select an arrow and the inspector explains it. Open Source and the statement is there to read.</p>
 <p>That is the moment I built RepoGraph for. You start with a pricing function, follow two links and find the little counter in the header. Now you know one more place to check before you make the change.</p>
 <p>Try it in the <strong>Pulse Commerce</strong> demo. Find <strong>cartEngine.ts</strong> and follow the incoming links through <strong>useCart.ts</strong> to <strong>TopNav.tsx</strong>.</p>
 <a class="quiet" href="${link("how-it-works")}">How I built RepoGraph ${icon("ArrowRight")}</a>
 </article>`;
