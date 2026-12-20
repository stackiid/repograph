import { header, icon } from "./parts.mjs";
const options = {
  zip: [
    "Local ZIP",
    "FileZipper",
    "Choose a project ZIP",
    "Your archive stays in this browser.",
    "Choose ZIP",
    "Choose your archive",
    "Start with the project folder saved as a ZIP.",
  ],
  github: [
    "Public GitHub",
    "CodeBranch",
    "Enter a public repository",
    "A fetch contacts GitHub. Review the URL first.",
    "Review URL",
    "Check the repository",
    "Confirm the public owner and repository before fetching.",
  ],
  snapshot: [
    "Snapshot",
    "FileImport",
    "Open a saved map",
    "Use a .repograph or graph JSON file.",
    "Choose snapshot",
    "Review your snapshot",
    "Source is available only when included in the file.",
  ],
};
export function open(state) {
  const error = state === "failed",
    busy = state === "reading",
    current = options[state] ? state : "zip";
  const [, symbol, title, hint, action, step, detail] = options[current];
  const steps = [
    [step, detail],
    ["Review analysis", "Check file counts and any warnings."],
    ["Trace an import", "Select a connection to see its source line."],
  ];
  const panel = busy
    ? `<div class="drop" role="status">${icon("Map")}<h2>Reading project files</h2>
      <p>pulse-commerce-web.zip</p><div class="progress"><span></span></div><small>Extracting 12 of 19 files</small>
      <a class="bare" href="#map">View finished example ${icon("ArrowRight")}</a><a class="cancel" href="#zip">Cancel</a></div>`
    : `<div class="drop ${error ? "failed" : ""}">
        <div class="symbol">${icon(error ? "TriangleExclamation" : symbol)}</div>
        <h2>${error ? "This ZIP couldn’t be opened" : title}</h2>
        <p>${error ? "The archive may be incomplete. Create a new ZIP or choose another file." : hint}</p>
        ${current === "github" ? '<code class="repo">github.com/owner/project</code>' : ""}
        <a class="primary" href="${error ? "#zip" : "#reading"}">${icon(error ? "RotateRight" : current === "github" ? "MagnifyingGlass" : "FolderOpen")}${error ? "Try another ZIP" : action}</a>
     </div>`;
  return `${header('<a href="#home">Home</a>')}
    <main class="upload">
      <div class="eyebrow">Import / Preview</div><h1>Open a project</h1>
      <div class="columns">
        <section>
          <nav class="tabs" aria-label="Source">${Object.entries(options)
            .map(
              ([k, [name]]) =>
                `<a href="#${k}" ${current === k ? 'aria-current="page"' : ""}>${name}</a>`,
            )
            .join("")}</nav>
          ${panel}
          <div class="exampleLinks"><a href="#map">${icon("Map")} Explore demo</a><a href="#saved">${icon("ClockRotateLeft")} Saved projects</a></div>
        </section>
        <aside class="guide"><h2>Your next steps</h2><ol>${steps.map(([name, text], i) => `<li ${i === (busy ? 1 : 0) ? 'aria-current="step"' : ""}><div><strong>${name}</strong><p>${text}</p></div></li>`).join("")}</ol></aside>
      </div>
    </main>
    <footer class="public"><span>${icon("Lock")} Local analysis</span>${busy || error || current !== "zip" ? "" : '<a href="#failed">Review a failed ZIP</a>'}</footer>`;
}
export const saved = `${header('<a href="#zip">Back to Import</a>')}<main class="upload"><div class="eyebrow">This device</div><h1>Saved projects</h1><p>No projects saved in this preview.</p><a class="primary" href="#zip">Open a project</a></main>`;
