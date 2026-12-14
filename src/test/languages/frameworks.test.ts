import { it, expect } from "vitest";
import { project } from "./project";
import { generateArchitectureMarkdownReport } from "../../core/export/markdown";

it("requires API provenance for React providers, hooks, components and routes", async () => {
  const g = await project({
    "Page.tsx":
      'import * as R from "react"; import {Route as LinkRoute, createBrowserRouter as make} from "react-router-dom";\nconst Theme=R.createContext(null); export function useActive(){return R.useState(false)}\nexport function View(){return <Theme.Provider><LinkRoute path="/home" /></Theme.Provider>}\nmake([{path:"/view",element:<View/>}])',
  });
  const f = g.nodes[0].frameworks ?? [];
  expect(f.map((x) => x.role)).toEqual(
    expect.arrayContaining(["hook", "component", "provider", "route"]),
  );
  expect(f).toContainEqual(
    expect.objectContaining({ role: "component", label: "View", line: 3, confidence: "inferred" }),
  );
  expect(g.nodes[0].routesDetected).toEqual(["/home", "/view"]);
  expect(generateArchitectureMarkdownReport(g)).toContain("React Router route /home");
});
it("does not infer frameworks from names, unrelated imports, shadowed bindings, strings or route-shaped objects", async () => {
  const g = await project({
    "pages/useFoo.tsx":
      'import {Route} from "lib"; import {useState} from "react"; const r={path:"/x",component:Foo}; function useFoo(useState){return useState(1)}; const s="<Route path=bad/>"; const v=<Route path="/no"/>;',
    "View.tsx": "export function Fake(){return 2}",
  });
  for (const n of g.nodes) {
    expect(n.frameworks ?? []).toHaveLength(0);
    expect(n.routesDetected).toHaveLength(0);
    expect(n.category).toBe("module");
  }
});
it("detects imported framework APIs across aliases and rejects type-only imports", async () => {
  const g = await project({
    "api.ts":
      'import {useRouter as nav} from "next/navigation"; import {defineComponent} from "vue"; import {defineStore} from "pinia"; import {InjectionToken,Injectable,Component} from "@angular/core"; import {writable} from "svelte/store"; import {configureStore} from "@reduxjs/toolkit"; nav(); defineComponent({}); defineStore("items",{}); @Injectable() class Api{} @Component({}) class Page{} writable(1);configureStore({});',
    "types.ts": 'import type {useRouter} from "next/navigation"; useRouter();',
  });
  expect(g.nodes[0].frameworks?.map((f) => f.framework)).toEqual([
    "Next.js",
    "Vue",
    "Vue",
    "Angular",
    "Angular",
    "Svelte",
    "Redux",
  ]);
  expect(g.nodes[1].frameworks).toEqual([]);
});

it("validates persisted framework evidence locations and preserves source-free explanations", async () => {
  const g = await project({ "main.ts": "import {useRouter} from 'next/navigation';useRouter()" });
  expect(g.nodes[0].frameworks?.[0].method).toBe("imported-api");
  const { parseAndValidateSnapshotJson, serializeProjectSnapshot } = await import(
    "../../core/export/snapshot"
  );
  const encoded = serializeProjectSnapshot(g);
  expect(parseAndValidateSnapshotJson(encoded).nodes[0].frameworks).toEqual(g.nodes[0].frameworks);
  const item = g.nodes[0].frameworks?.[0];
  if (item) item.line = 99;
  expect(() => serializeProjectSnapshot(g)).toThrow(/framework/);
});

it("recognizes named routing APIs and namespace calls while ignoring computed paths", async () => {
  const g = await project({
    "nav.ts": `import * as pages from 'next/router';import * as app from 'next/navigation';
 import {provide} from 'vue';import {readable,derived} from 'svelte/store';
 import * as R from 'react-router';
 pages.useRouter();app.redirect('/login');app.usePathname();provide('a',1);
 const signal=readable(1); derived(signal,x=>x);
 R.createHashRouter([{path:'/hash'}]);R.createMemoryRouter([{path:'/memory'}]);R.useRoutes([{path:'/literal'},{path:computed}]);`,
  });
  const fs = g.nodes[0].frameworks ?? [];
  expect(fs.filter((f) => f.role === "navigation")).toHaveLength(3);
  expect(fs.filter((f) => f.role === "provider")).toHaveLength(1);
  expect(fs.filter((f) => f.role === "store")).toHaveLength(2);
  expect(g.nodes[0].routesDetected).toEqual(["/hash", "/memory", "/literal"]);
});
