import { article, cta } from "../shared/article.mjs";
export default (link) =>
  article(
    "Guide",
    "Make your first code map",
    "Start with a ZIP for local analysis. If you just want to explore the controls, choose Try isolated demo on the import screen.",
    [
      [
        "zip",
        "Open a local ZIP",
        `<ol><li>Compress the project folder. Leave out generated builds, dependencies and anything you do not want to inspect.</li>
 <li>Open Import, select Local ZIP and choose <strong>Choose ZIP file</strong>, or drop the ZIP on the import area.</li>
 <li>Let RepoGraph read the files. When the graph opens, check Diagnostics for skipped or unresolved items.</li></ol>
 <p>The default limits are 1 GB local ZIP, 4 GiB declared, 150 MiB of source, 2,500 retained files and 1.5 MiB per text file. Check Limits and Privacy before importing if you need different settings.</p>`,
      ],
      [
        "github",
        "Import a public GitHub repository",
        `<p>In Standard, choose <a href="${link("import")}#github">GitHub</a>. Paste a public repository or branch URL, or enter <code>owner/repository</code>. Choose <strong>Analyze Public Repo</strong> to request repository data. For more than 260 files, truncated trees, rate limits or private work, use a ZIP. Strict Local-Only Mode disables public imports.</p>`,
      ],
      [
        "folder",
        "Review a local folder",
        `<ol><li>Select Open folder. Grant read access or confirm the folder selection when your browser prompts you.</li><li>Review the included and skipped files.</li><li>Choose Analyze folder. Refresh after editing, or reselect the same folder when asked.</li></ol>`,
      ],
      [
        "snapshot",
        "Reopen a map",
        `<p>Select Snapshot, choose <strong>Choose snapshot</strong> and select a compatible export. If a snapshot omits source, its map can still open. Import the original project ZIP to inspect code.</p><p>For a project you saved in this browser, go to <a href="${link("import")}#saved">Saved projects</a> and choose Open. Device storage can be cleared. Keep a separate export for backup.</p>`,
      ],
      [
        "navigation",
        "Move around the map",
        `<p>Choose Open folder to review a read-only scope. Open folder uses the available browser picker. If folder selection is unavailable, use Local ZIP. Refresh after edits or reselect the folder. ZIP, GitHub and saved projects show a five-second countdown. The wand replays file creation. Reduce motion keeps the countdown and removes the animation.</p><p>Open <strong>Pan graph</strong> beside the wand. Use the four buttons or the arrow keys while the control has focus. Tap Pan graph again to close the pad. Fit brings the whole map back into view.</p><p>Follow a moving dot from the importing file to its dependency. Select a file to emphasize its connections. On small screens, tap Inspect in the bottom bar for details. Settings is beside it. For dense maps, use Files or Table to choose a file and Center to inspect it.</p>`,
      ],
      [
        "trace",
        "Follow a dependency",
        `<ol><li>In the Pulse Commerce demo, select <code>src/App.tsx</code> in Files or Table View.</li><li>Use Center Node to bring it into view. Inspect incoming and outgoing links, then open Source Preview.</li><li>Go to line 3. Compare the import of <code>TopNav</code> with the connection in the graph.</li></ol><p>JavaScript, TypeScript, JSX, TSX, Python, Java and Go have language-specific analysis. HTML, CSS, JSON and Markdown can also be read with syntax colors. Analysis coverage varies by language.</p>`,
      ],
      [
        "keyboard",
        "Keyboard shortcuts",
        `<dl class="shortcuts"><dt>Ctrl or Cmd + K</dt><dd>Open commands outside text fields when enabled.</dd><dt>Tab and Shift + Tab</dt><dd>Move between controls.</dd><dt>Up and Down</dt><dd>Select a line in the focused source region.</dd><dt>Page Up and Page Down</dt><dd>Move by 80 lines in source.</dd><dt class="keyboard-help">Escape</dt><dd class="keyboard-help">Close the current hint, choice list or dialog.</dd></dl>`,
      ],
      [
        "recovery",
        "If something goes wrong",
        `<p>For a damaged ZIP, make a fresh archive from the project folder. To focus on a language, open File types and connections or enter <code>lang:python</code> in Explorer. Clear the search to restore the map. For a partial map, inspect Diagnostics and compare excluded paths with the import settings. For an incompatible snapshot, return to the original source.</p><p>When another tab has changed a saved project, export your open work before reopening the latest copy. For more help, <a href="${link("contact")}#support">describe the problem</a> without sharing private code.</p>${cta("Open Import", link("import"))}`,
      ],
    ],
  );
