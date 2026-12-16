import { it, expect } from "vitest";
import { componentMap } from "../../core/components/componentMap";
import { project } from "../languages/project";
import { snapshotPayload } from "../../core/export/snapshot";
it("maps aliased JSX and explicit props, not spread contents or string decoys", async () => {
  const g = await project({
    "Card.tsx": "export function Card(){return <p/>}",
    "Home.tsx":
      "import {Card as Tile} from './Card';const hint='<Tile fake />';\nexport function Home(){return <Tile title='x' hidden {...other}/>}",
  });
  const file = g.nodes.find((n) => n.name === "Home.tsx")!,
    card = g.nodes.find((n) => n.name === "Card.tsx")!;
  const d = componentMap(g, file);
  expect(d.outgoing).toHaveLength(1);
  expect(d.outgoing[0].reason).toContain("title, hidden");
  expect(d.outgoing[0].reason).toContain("Spread");
  expect(d.outgoing[0].reason).not.toContain("fake");
  expect(d.outgoing[0].target?.id).toBe("Card.tsx");
  expect(d.outgoing[0].line).toBe(2);
  expect(componentMap(g, card).incoming[0].file).toBe("Home.tsx");
  expect(componentMap(snapshotPayload(g), file).outgoing[0].reason).not.toContain("title");
});
it("distinguishes context, provider, hook, store, consumer and route evidence", async () => {
  const g = await project({
    "app.tsx":
      "import {useContext,createContext} from 'react';import {Provider,useSelector} from 'react-redux';import {configureStore} from '@reduxjs/toolkit';import {Route} from 'react-router-dom';const store=configureStore({});const Theme=createContext(null);export function App(){useContext(Theme);useSelector(x=>x);return <Provider store={store}><Theme.Provider><Route path='/home'/></Theme.Provider></Provider>}",
  });
  const rows = componentMap(g, g.nodes[0]).rows;
  expect(rows.map((x) => x.kind.toLowerCase())).toEqual(
    expect.arrayContaining(["context", "provider", "hook", "store", "consumer", "route"]),
  );
  expect(rows.some((r) => r.label.includes("Redux provider for store"))).toBe(true);
});
it("excludes shadowed consumer calls and fake components in strings", async () => {
  const g = await project({
    "ui.tsx":
      "import {useSelector} from 'react-redux';function view(useSelector){useSelector(1);return '<Box/>'}",
  });
  const x = componentMap(g, g.nodes[0]);
  expect(x.rows.some((r) => r.kind === "Consumer")).toBe(false);
  expect(x.outgoing.some((r) => r.kind === "Composition")).toBe(false);
});
