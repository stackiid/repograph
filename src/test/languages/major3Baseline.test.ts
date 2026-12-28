import { it, expect } from "vitest";
import { project } from "./project";
import { componentMap } from "../../core/components/componentMap";
it("retains the ten Major-3 evidence groups and locations", async () => {
  const g = await project({
    "app.tsx": `import {createContext} from 'react'; import {Provider} from 'react-redux'; import {Route} from 'react-router-dom'; import {configureStore} from '@reduxjs/toolkit';
const Store=configureStore({}); const Theme=createContext(null);
export function App(){return <Provider store={Store}><Theme.Provider><Route path="/home"/></Theme.Provider></Provider>}`,
    "api.ts": `import {useRouter} from 'next/navigation';import {defineComponent} from 'vue';import {createRouter} from 'vue-router';import {defineStore} from 'pinia';import {Component} from '@angular/core';import {writable} from 'svelte/store';
useRouter();
defineComponent({});
createRouter({routes:[{path:'/inbox'}]});
defineStore('items',{});
@Component({}) class Card{}
writable(1);`,
  });
  const facts = g.nodes.flatMap(
    (n) => n.frameworks?.map((f) => [f.framework, f.role, f.line].join("/")) ?? [],
  );
  expect(facts).toEqual(
    expect.arrayContaining([
      "Next.js/navigation/2",
      "Vue/component/3",
      "Vue/route/4",
      "Vue/store/5",
      "Angular/component/6",
      "Svelte/store/7",
      "Redux/store/2",
      "React Router/route/3",
      "React/component/3",
    ]),
  );
  const app = g.nodes.find((n) => n.path === "app.tsx")!;
  expect(componentMap(g, app).rows.some((r) => r.label.includes("Redux provider for Store"))).toBe(
    true,
  );
});
