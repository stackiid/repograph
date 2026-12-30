import { identity } from "../settings.mjs";
import { article } from "../shared/article.mjs";
export default (link) =>
  article(
    "Privacy / Draft for review",
    "Privacy policy",
    "RepoGraph is operated by Ubaid Ahmad in Pakistan for developers worldwide. This draft describes the current build. Service retention periods and the final effective date are pending review.",
    [
      [
        "projects",
        "Your projects",
        `<p>Local ZIP and snapshot analysis runs in your browser. RepoGraph does not upload those files for analysis. Public pages do not open the project database. The analyzer can display file paths, code, analysis results and project names to anyone using your browser profile.</p>`,
      ],
      [
        "storage",
        "Browser storage",
        `<p>Display, guide and analysis preferences use local storage (<code>repograph_preferences_v1</code>). Saving a workspace can retain source, graph data and review notes in IndexedDB (<code>repograph_local_db</code>). These records generally remain until you remove them or the browser clears or evicts them. Profiles and their rules use <code>repograph_profiles</code>. The project database can keep saved views, decisions and optional recovery drafts. Theme and motion settings also apply on public pages. Anyone with access to the browser profile may be able to read them.</p><p>Review changes keeps its optional diff, history, LCOV and private checklist in the current session. Closing Insights drops that review. Its reports omit paths by default. Adding paths and a matching key can identify a project. Check print headers and downloaded files separately.</p><p>Remove a project through its dashboard, or use Clear Local Data in Settings to remove saved data and preferences. Close open projects to clear their in-memory view. Clear offline launch separately in <a href="${link("import")}#settings">Limits and privacy</a>. Continuing to use RepoGraph after a reset can save new preferences. Downloaded exports must be removed from your device separately.</p>`,
      ],
      [
        "requests",
        "Network requests",
        `<p>The GitHub Pages host records your IP address for security when serving a page. See <a href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages" rel="noreferrer">GitHub Pages data collection</a>. Choosing a public GitHub import sends repository and file requests to GitHub. External links open the destination’s site.</p><p>Strict Local-Only Mode disables public imports and optional offline installation. It cannot stop your browser loading the site. If enabled separately, offline launch caches verified copies of Home and Import, never your projects. Your browser may check for service worker updates even in local-only mode. The site cache uses the <code>repograph-shell-v1</code> prefix and the current path. It remains until removal, replacement or browser eviction.</p><p>Pages on the same origin may share browser storage. Use a separate browser profile if needed. Check filenames, symbols and notes before sharing a report. PNG contains no source bodies. JSON and .repograph snapshots can include source only if you select it for that download.</p>`,
      ],
      [
        "contact",
        "Contact information",
        `<p>The review form simulates delivery locally. It has no live submission route and does not save your message. A direct email sends your address, message and any name you provide through mail services to Ubaid so he can reply. No fixed retention period has been approved.</p><p>If live form delivery is enabled later, the entered fields will be handled by an external delivery service. Its retention, processing locations and required notices must be reviewed before activation.</p>`,
      ],
      [
        "tracking",
        "Cookies and analytics",
        `<p>RepoGraph sets no analytics cookies and loads no analytics service in this build. There is no optional tracking to accept. Essential browser storage supports the settings and features described above.</p>`,
      ],
      [
        "questions",
        "Questions and requests",
        `<p>For a privacy request, correction or deletion of correspondence, email <a href="mailto:${identity.email}">${identity.email}</a>. Please omit private code. Ubaid cannot retrieve a project saved only in your browser. Regional disclosures and applicable rights are pending review before release.</p>`,
      ],
    ],
  );
