import { expect, it } from "vitest";
import { project } from "../languages/project";
import { routeIndex } from "../../core/frameworks/routeIndex";
it("reports nested literal paths, custom expressions, alias resolution and entry reasons", async () => {
  const g = await project({
    "main.ts":
      "import {createBrowserRouter as make} from 'react-router';\nmake([{path:'/a',children:[{path:'item'}]}])",
    "views.tsx":
      "import {Route} from 'react-router-dom';const x=<Route path={compute()}/>;function f(Route){return <Route path='/fake'/>}",
    "vue.ts": "import { createRouter } from 'vue-router'; createRouter({routes:[{path:'/v'}]})",
    "angular.ts": "import {provideRouter as setup} from '@angular/router'; setup([{path:'cart'}])",
    "unrelated.ts": "const x={path:'wrong'}",
  });
  const v = routeIndex(g);
  expect(v.routes.map((r) => r.label).sort()).toEqual(["/a", "/v", "cart", "item"]);
  expect(v.unknown).toHaveLength(1);
  expect(v.routes.find((r) => r.label === "item")?.line).toBe(2);
  expect(v.entries.some((r) => r.id === "main.ts")).toBe(true);
  expect(
    routeIndex({ ...g, rules: { ...g.rules, entries: ["main.ts"] } }).entries[0].confidence,
  ).toBe("configured");
});
it("infers Next file routes only with framework and export evidence, without fake lines", async () => {
  const pages = {
    "app/(site)/news/[id]/page.tsx": "export default function Page(){return <div/>}",
    "pages/index.tsx": "export default function Home(){return <p/>}",
    "pages/no.ts": "export const n=1",
  };
  expect(routeIndex(await project(pages)).routes).toEqual([]);
  const routes = routeIndex(
    await project({ ...pages, "next.config.js": "export default {}" }),
  ).routes;
  expect(routes.map((r) => r.label).sort()).toEqual(["/", "/news/[id]"]);
  expect(routes.every((r) => !r.line && r.confidence === "inferred")).toBe(true);
});
