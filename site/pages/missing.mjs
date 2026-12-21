import { cta } from "../shared/article.mjs";
export default (
  link,
) => `<section class="wrap prose missing"><span class="kicker">Error 404</span><h1>Page not found</h1>
 <p>This link may be out of date. Return to Home or open Import to find saved projects in this browser.</p>
 ${cta("Go to Home", link("home"))} <a class="quiet" href="${link("import")}">Open Import</a></section>`;
