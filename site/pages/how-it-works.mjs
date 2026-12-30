import { article } from "../shared/article.mjs";
export default (link) =>
  article(
    "How it works",
    "From source to a graph",
    "Each line on the map starts with evidence in a file. Here is how I built RepoGraph to find it, and how you can check the result.",
    [
      [
        "read",
        "Read the project",
        `<p>I built the analyzer to run in the browser. It checks archive paths and sizes before extracting eligible files. It filters dependencies, generated output and binary files. Analyzing a project does not run its code.</p><p>A public repository takes a different route. RepoGraph asks GitHub for metadata and a file tree, then retrieves eligible public files.</p>`,
      ],
      [
        "parse",
        "Find an import",
        `<p>Workers handle analysis away from the main interface where available. The JavaScript and TypeScript analyzer uses Babel. Language-specific Lezer parsers cover Python, Java and Go. For the other 65 languages, local scanners look for declarations and references such as imports, includes and SQL table names. Each language has its own analysis limits.</p><div class="fragment"><span>pulse-commerce-web / src/main.tsx</span><code>3   <b>import</b> { App } <b>from</b> "./App";</code></div><p>The parser records the import, its specifier and its location. This line gives us a question we can check. Which file does <code>./App</code> mean here?</p>`,
      ],
      [
        "resolve",
        "Resolve the path",
        `<p>Starting in <code>src</code>, the resolver checks supported file extensions and finds <code>src/App.tsx</code>. The edge points from the importing file to its dependency. Open the connection to check its evidence.</p><p>Dynamic strings, runtime reflection, generated modules and unsupported alias rules can obscure links. Treat estimates and unresolved references as leads for review.</p>`,
      ],
      [
        "navigate",
        "Draw and inspect",
        `<p>React Flow displays the files and edges. Different layouts change where nodes sit, while the source relationship stays the same. You can trace paths, check cycles or switch to a table. Source Preview colors the masked text locally.</p>`,
      ],
      [
        "update",
        "Save, compare and export",
        `<p>When you choose Save, RepoGraph writes a workspace to this browser using IndexedDB. Updating from another ZIP can reuse analysis of unchanged files before resolving relationships again.</p><p>In Insights, choose Review changes to compare two local revisions. Trace a removed export on the old map and check a new dependency on the new map. Follow the lines in each path. A suggested test might check a different behavior.</p><p>Export a PNG, SVG, report or portable snapshot to take your findings elsewhere. Review file names, paths and source options before sharing. <a href="${link("guide")}">Try the guided example</a>.</p>`,
      ],
    ],
  );
