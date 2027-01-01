import { identity } from "../settings.mjs";
import { article } from "../shared/article.mjs";
export default (link) =>
  article(
    "Your data",
    "Privacy policy",
    "RepoGraph is operated by Ubaid Ahmad in Pakistan for developers worldwide. Here’s what stays on your device, what you choose to share and how to remove your data.",
    [
      [
        "projects",
        "Your projects",
        `<p>Local folder, ZIP and snapshot analysis runs in your browser. RepoGraph does not upload those files for analysis. Public pages do not open the project database. The analyzer can display file paths, code, analysis results and project names to anyone using your browser profile.</p>`,
      ],
      [
        "storage",
        "Browser storage",
        `<p>Display, guide and analysis preferences use local storage (<code>repograph_preferences_v1</code>). Saving a workspace can retain source, graph data and review notes in IndexedDB (<code>repograph_local_db</code>). These records generally remain until you remove them or the browser clears or evicts them. Profiles and their rules use <code>repograph_profiles</code>. The project database can keep saved views, decisions and optional recovery drafts. Theme and motion settings also apply on public pages. Anyone with access to the browser profile may be able to read them.</p><p>Review changes keeps its optional diff, history, LCOV and private checklist in the current session. Closing Insights drops that review. Its reports omit paths by default. Adding paths and a matching key can identify a project. Check print headers and downloaded files separately.</p><p>Remove a project through its dashboard, or use Clear Local Data in Settings to remove saved data and preferences. Close open projects to clear their in-memory view. Clear offline launch separately in <a href="${link("import")}#settings">Limits and privacy</a>. Continuing to use RepoGraph after a reset can save new preferences. Downloaded exports must be removed from your device separately.</p>`,
      ],
      [
        "requests",
        "Network requests",
        `<p>The GitHub Pages host records your IP address for security when serving a page. See <a href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages" rel="noreferrer">GitHub Pages data collection</a>. Local analysis requires no remote files. In Standard, submitting a public GitHub import sends the repository name, ref and requested file paths to GitHub. Requests omit credentials and referrer. Strict Local-Only Mode disables public imports. Private contains no public importer. External links open the destination’s site.</p><p>Strict Local-Only Mode restricts external links and new offline installations. It also blocks sending the contact form when the preference is available on the same origin. If you enable offline launch, the browser keeps application assets in a cache identified by the <code>repograph-shell-v1</code> prefix and the current path. The cache remains until removal, replacement or browser eviction.</p><p>Pages on the same origin may share browser storage. Use a separate browser profile if needed. Check filenames, symbols and notes before sharing a report. PNG contains no source bodies. JSON and .repograph snapshots can include source only if you select it for that download.</p>`,
      ],
      [
        "contact",
        "Contact information",
        `<p>When you choose Send message, an external form service processes your topic, email address, subject, message, any additional details and your name if supplied. The service also receives connection information such as your IP address. Ubaid uses this information to respond. RepoGraph does not attach your project or save your message in browser storage.</p><p>Direct email goes through your email provider. No fixed retention period has been set for correspondence. To request deletion, use the email below.</p>`,
      ],
      [
        "tracking",
        "Cookies and analytics",
        `<p>RepoGraph uses no analytics cookies or tracking services. Essential browser storage supports the settings and features described above.</p>`,
      ],
      [
        "questions",
        "Questions and requests",
        `<p>For a privacy request, correction or deletion of correspondence, email <a href="mailto:${identity.email}">${identity.email}</a>. Please omit private code. Ubaid cannot retrieve a project saved only in your browser.</p>`,
      ],
    ],
  );
