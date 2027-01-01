// Render the dependency diagram using only the local Pulse Commerce example.
import { readFileSync } from "node:fs";
import { brand } from "./shared/header.mjs";
const font = name => readFileSync("src/shared/theme/fonts/" + name + ".woff2").toString("base64");
function file(x, y, kind, label, accent = false) {
  return `<div class="node${accent ? " focus" : ""}" style="left:${x}px;top:${y}px"><small>${kind}</small>${label}</div>`;
}
process.stdout.write(`<!doctype html><html lang="en"><meta charset="utf-8"><title>RepoGraph social card</title><style>
@font-face{font-family:Inter;src:url(data:font/woff2;base64,${font("inter")})}
@font-face{font-family:Mono;src:url(data:font/woff2;base64,${font("jetbrains-mono")})}
*{box-sizing:border-box}
body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;color:#fff4df;background:linear-gradient(180deg,#191716,#291d17);font-family:Inter}
body:before{content:"";position:absolute;inset:0;background:radial-gradient(#ffe8b824 1.1px,transparent 1.4px) 0 0/24px 24px;top:300px}
header{display:flex;align-items:center;justify-content:space-between;padding:55px 74px 0}
.brand{display:flex;align-items:center;gap:14px;font-size:34px;font-weight:750;letter-spacing:-1.2px}
.brand svg{width:50px;height:50px}
small,aside{font:650 16px Mono;letter-spacing:2px;color:#ffc470;text-transform:uppercase}
h1{font:740 77px/1.06 Inter;letter-spacing:-4px;margin:42px 0 0;text-align:center}
h1 span{color:#ff9359}
p{font:460 26px Inter;color:#e3d6ca;text-align:center;margin:17px 0 0}
.node{background:#292321;position:absolute;width:276px;height:88px;border-radius:15px;border:2px solid #80614a;display:grid;align-content:center;gap:6px;padding-left:23px;font:650 24px Mono;letter-spacing:-1px}
.node small{font-size:14px}
.focus{background:#ff9657;color:#301704;border-color:#ffb079;box-shadow:0 0 48px #fd652727}
.focus small{color:#5d260a}
.links{position:absolute;inset:0}
</style><body>
<header>${brand}<aside>Codebase explorer</aside></header>
<h1>What depends on <span>this file?</span></h1>
<p>Trace an import from the map to the exact line of code.</p>
<svg class="links" viewBox="0 0 1200 630" fill="none">
<path d="M350 379H398Q418 379 418 399V410Q418 430 438 430H461M350 513H398Q418 513 418 493V482Q418 462 438 462H461M737 446H849" stroke="#ffb659" stroke-width="4"/>
<path d="M461 430l-15 -9v18zM461 462l-15 -9v18zM849 446l-15 -9v18z" fill="#ffb659"/>
<g fill="#ffbf65"><circle cx="350" cy="379" r="7"/><circle cx="350" cy="513" r="7"/><circle cx="737" cy="446" r="7"/></g>
</svg>
${file(74,335,"Component","TopNav.tsx")}
${file(74,469,"Page","CheckoutPage.tsx")}
${file(461,402,"Shared hook","useCart.ts",true)}
${file(849,402,"Service","cartEngine.ts")}
</body></html>`);
