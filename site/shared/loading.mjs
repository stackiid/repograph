import { readFileSync } from "node:fs";
export const loaderCSS = readFileSync("src/shared/ui/feedback/loader.css", "utf8");
export const loader =
  '<span class="node-loader node-loader-large" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>';
export const curtainCSS = loaderCSS + readFileSync("site/shared/curtain.css", "utf8");
export const departure =
  '<div id="opening-import" class="rg-curtain" role="status" hidden>' +
  loader +
  "<strong>RepoGraph</strong><span>Opening Import</span></div>";
// Place the loader before embedded fonts and content. No JS leaves the static page readable.
export const arrival = `<div id="site-boot" class="rg-curtain" role="status" hidden>${loader}<strong>RepoGraph</strong><span>Loading page</span></div>
<script>(()=>{const veil=document.getElementById("site-boot");veil.hidden=false;
function done(){veil.dataset.ready="";setTimeout(()=>veil.remove(),210)}
window.addEventListener("pageshow",e=>{if(e.persisted)veil.remove()});
document.addEventListener("DOMContentLoaded",()=>requestAnimationFrame(()=>{
 Promise.resolve(document.fonts?.ready).then(()=>requestAnimationFrame(done),done)
}),{once:true});
setTimeout(()=>{if(veil.isConnected){veil.querySelector("span:last-child").textContent="Still loading. Check your connection.";const retry=document.createElement("a");retry.href=location.href;retry.textContent="Retry";veil.append(retry)}},15000)
})();</script>`;
