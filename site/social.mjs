import { common } from "./build.mjs";
import { brand } from "./shared/header.mjs";
import { example } from "./pages/example.mjs";
import { readFileSync } from "node:fs";
const bundle = common();
process.stdout
  .write(`<!doctype html><html lang="en" data-theme="dark"><meta charset="utf-8"><style>${bundle.css}${readFileSync("site/styles/home.css", "utf8")}
body{width:1200px;height:630px;display:grid;grid-template-columns:1fr 550px;gap:22px;align-items:center;padding:64px;background:var(--paper);border-top:8px solid var(--gold)}
.brand{font-size:29px;gap:14px}.brand svg{width:46px;height:46px}
h1{font-size:66px;letter-spacing:-.06em;margin:48px 0 24px}
h1 em{font-style:normal;color:var(--action);display:block}
p{font-size:21px;line-height:1.45;max-width:400px}
*{animation:none!important}
</style><body><section>${brand}<h1>What depends <em>on this file?</em></h1><p>Trace imports and inspect the code behind each connection.</p></section>${example()}</body></html>`);
