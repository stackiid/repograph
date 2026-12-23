import { entries, identity, pathFor, drafts } from "../settings.mjs";
import { loader } from "./loading.mjs";
import { header } from "./header.mjs";
import { footer } from "./footer.mjs";
export function layout(key, content, { css, icon, theme, behavior, contact, notices }) {
  const [title, summary] = entries[key];
  const base = key === "home" || key === "missing" ? "./" : "../";
  const link = (dest) => base + pathFor(dest);
  const canonical = identity.base + pathFor(key);
  const missing = key === "missing";
  const root = new URL(identity.base).pathname;
  const origin = missing
    ? `<base href="${root}"><script>if(location.protocol==="file:")document.querySelector("base").remove();else if(!location.pathname.startsWith("${root}"))document.querySelector("base").href="/"</script>`
    : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
 ${origin}<title>${title}</title>
 <meta name="description" content="${summary}"><meta name="referrer" content="strict-origin">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'self'">
 <meta name="color-scheme" content="light dark">
 <meta name="robots" content="${drafts.has(key) || missing ? "noindex,nofollow" : "index,follow"}">
 ${missing ? "" : `<link rel="canonical" href="${canonical}">`}
 <meta property="og:type" content="website"><meta property="og:site_name" content="RepoGraph">
 <meta property="og:title" content="${title}"><meta property="og:description" content="${summary}">
 <meta property="og:url" content="${canonical}"><meta property="og:image" content="${identity.base}assets/social.png">
 <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
 <meta property="og:image:alt" content="RepoGraph shows main.tsx importing App.tsx in the Pulse Commerce demo.">
 <meta name="twitter:card" content="summary_large_image">
 <link rel="icon" href="${icon}" type="image/svg+xml">
 <script>${theme}</script><style>${css}</style>
 </head><body data-page="${key}">${header(key, link)}
 <main id="main" tabindex="-1">${content(link)}</main><div id="opening-import" hidden role="status">${loader}Opening Import</div>
 ${footer(link)}<template>${notices}</template>
 <script>${behavior}</script>${key === "contact" ? `<script>${contact}</script>` : ""}</body></html>`;
}
