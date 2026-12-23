import { loader, loaderCSS } from "./shared/loading.mjs";
import { mark } from "./shared/icons.mjs";
// Stream the opening UI first, even when the distribution is a single self-contained HTML file.
export function stageEntry(html) {
  const i = html.indexOf('<script type="module"');
  const j = html.indexOf("</head>", i);
  const root = '<div id="root"></div>';
  if (i < 0 || j < i || !html.includes(root)) throw Error("Missing application bootstrap");
  const payload = html.slice(i, j);
  const shell =
    `<div id="root"><section id="rg-start">
 <header>` +
    mark +
    ` RepoGraph</header><div class="start-wrap"><div class="start-card"><i></i><i></i></div>
 <div id="rg-wait" role="status" hidden>${loader}<strong>Opening Import</strong><p>Loading the local analyzer. No project files have been selected.</p><a href="./index.html">Retry</a> <a href="../index.html">Return Home</a></div>
 <noscript>Enable JavaScript to analyze a project. <a href="../index.html">Return Home</a></noscript></div></section>
 <script>(()=>{const panel=document.getElementById("rg-wait");const message=panel.querySelector("p");
 const show=()=>{if(panel.isConnected)panel.hidden=false};
 const failure=()=>{show();panel.querySelector(".node-loader")?.remove();message.textContent="Import could not finish loading. Check your connection and retry."};
 const slow=setTimeout(show,150),late=setTimeout(failure,30000);
 const cleanup=new MutationObserver(()=>{if(!panel.isConnected){clearTimeout(slow);clearTimeout(late);cleanup.disconnect();window.removeEventListener("error",failure);window.removeEventListener("offline",offline)}});
 const offline=()=>{show();panel.querySelector(".node-loader")?.remove();message.textContent="You are offline. If Import cannot open, reconnect and retry."};
 cleanup.observe(document.getElementById("root"),{childList:true});
 window.addEventListener("offline",offline,{once:true});
 window.addEventListener("error",failure,{once:true});})();</script></div>`;
  const style = `<style>
 ${loaderCSS}
 #rg-start{position:fixed;inset:0;overflow:auto;background:#fff8ed;color:#291e19;font:16px/1.6 system-ui,sans-serif}
 #rg-start header{display:flex;align-items:center;gap:10px;font-weight:700;font-size:21px;padding:21px max(5%,calc((100% - 1220px)/2));border-bottom:1px solid #85695944}
 #rg-start a{color:inherit;margin-right:22px;text-underline-offset:4px}
 .start-wrap{max-width:1110px;width:90%;margin:8vh auto}.start-card i{display:block;width:min(75%,400px);height:34px;border-radius:10px;background:#99704e18;margin-bottom:24px}
 .start-card i+i{height:14px;width:55%}
 #rg-wait{padding:42px 24px;text-align:center;border-radius:18px;border:1px solid #85695977;max-width:550px;margin:30px auto} #rg-wait strong{font-size:1.3rem} #rg-start{--action:#b4360c} #rg-start:has(#rg-wait:not([hidden])) .start-card{display:none}
 @media(prefers-color-scheme:dark){#rg-start{--action:#ff8a50;background:#231e1d;color:#fff8ed}}
 html[data-start="light"] #rg-start{background:#fff8ed;color:#291e19}html[data-start="dark"] #rg-start{--action:#ff8a50;background:#231e1d;color:#fff8ed}
 </style><script>try{const preferences=JSON.parse(localStorage.getItem("repograph_preferences_v1")||"{}");document.documentElement.dataset.motion=preferences.motionPref||"system";document.documentElement.dataset.start=preferences.display?.color||preferences.theme||"system"}catch{}</script>`;
  return html.slice(0, i) + style + html.slice(j).replace(root, () => shell + payload);
}
