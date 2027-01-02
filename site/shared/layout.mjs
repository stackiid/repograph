import { discovery } from "./discovery.mjs";
import { entries, identity, pathFor, drafts } from "../settings.mjs";
import { curtainCSS, arrival, departure } from "./loading.mjs";
import { header } from "./header.mjs";
import { footer } from "./footer.mjs";
export function layout(
  key,
  content,
  { css, icon, theme, behavior, filter, contact, notices, touch },
) {
  const [title, summary] = entries[key];
  const base = key === "home" || key === "missing" ? "./" : "../";
  const link = (dest) => base + pathFor(dest);
  const canonical = identity.base + pathFor(key);
  const missing = key === "missing";
  const root = new URL(identity.base).pathname;
  // The same static error document serves the canonical site and its Pages mirror.
  // Match whole, known mount paths only. An unknown URL is never a trusted base.
  const pages = new URL(identity.repository).pathname.split("/").pop();
  const mounts = [root, `/${pages}/`].filter(path => path !== "/");
  const origin = missing
    ? `<base href="${root}"><script>(function(){
        const base=document.querySelector("base");
        if(location.protocol==="file:"){base.remove();return}
        base.href=${JSON.stringify(mounts)}.find(path=>location.pathname.startsWith(path))||"/";
      })()</script>`
    : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
 ${origin}<title>${title}</title>
 <meta name="description" content="${summary}"><meta name="referrer" content="strict-origin">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; connect-src ${key === "contact" ? identity.contactEndpoint : "'none'"}; form-action 'none'; base-uri 'self'">
 <meta name="color-scheme" content="light dark">
 <meta name="robots" content="${drafts.has(key) || missing ? "noindex,nofollow" : "index,follow"}">
 ${missing ? "" : `<link rel="canonical" href="${canonical}">`}
 ${discovery(key)}
 <link rel="apple-touch-icon" sizes="180x180" href="${touch}">
 <link rel="icon" href="${icon}" type="image/svg+xml">
 <script>${theme}</script><style>${curtainCSS}</style>
 </head><body data-page="${key}">${arrival}<style>${css}</style>${header(key, link)}
 <main id="main" tabindex="-1">${content(link)}</main>${departure}${footer(link)}<template>${notices}</template>
 <script>${behavior}</script>${key === "coverage" ? `<script>${filter}</script>` : ""}${key === "contact" ? `<script>${contact}</script>` : ""}</body></html>`;
}
