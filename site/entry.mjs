import { loader, curtainCSS, departure } from "./shared/loading.mjs";

// Stream the opening UI first, even when the distribution is a single self-contained HTML file.
export function stageEntry(html, navigate, dev = false) {
  const i = html.indexOf('<script type="module"');
  const j = dev ? i : html.indexOf("</head>", i);
  const root = '<div id="root"></div>';
  if (i < 0 || j < i || !html.includes(root)) throw Error("Missing application bootstrap");
  // Keep HTML entity decoding exact in the embedded parser. Only the JS spelling changes.
  const payload = html.slice(i, j).replaceAll("\u2014", "\\u2014");
  const shell = `${departure}<script>${navigate}</script><div id="root"><section id="rg-start">
 <div id="rg-wait" class="rg-curtain" role="status">${loader}<strong>RepoGraph</strong><p>Opening Import</p><div hidden><a href="./index.html">Retry</a> <a href="../index.html">Return Home</a></div>
 <noscript>Enable JavaScript to analyze a project. <a href="../index.html">Return Home</a></noscript></div></section>
 <script>(()=>{const panel=document.getElementById("rg-wait");const message=panel.querySelector("p");
 const show=()=>{if(panel.isConnected)panel.querySelector("div").hidden=false};
 const failure=()=>{clearTimeout(late);show();panel.querySelector(".node-loader")?.remove();message.textContent="Import could not finish loading. Check your connection and retry."};
 const late=setTimeout(()=>{show();message.textContent="Still loading Import. You can wait or retry."},15000);
 const cleanup=new MutationObserver(()=>{if(!panel.isConnected){clearTimeout(late);cleanup.disconnect();window.removeEventListener("error",failure);window.removeEventListener("offline",offline)}});
 const offline=()=>{show();panel.querySelector(".node-loader")?.remove();message.textContent="You are offline. If Import cannot open, reconnect and retry."};
 cleanup.observe(document.getElementById("root"),{childList:true});
 window.addEventListener("offline",offline,{once:true});
 window.addEventListener("error",failure,{once:true});})();</script></div>`;
  const style = `<meta name="color-scheme" content="light dark"><style>${curtainCSS}</style><script>try{const preferences=JSON.parse(localStorage.getItem("repograph_preferences_v1")||"{}");document.documentElement.dataset.motion=preferences.motionPref||"system";document.documentElement.dataset.start=preferences.display?.color||preferences.theme||"system"}catch{}</script>`;
  if (dev) return html.replace("</head>", style + "</head>").replace(root, () => shell);
  return html.slice(0, i) + style + html.slice(j).replace(root, () => shell + payload);
}
