import { it, expect } from "vitest";
import { project } from "../languages/project";
import { reuseMap, matchesComponent } from "../../core/design/reuseMap";
import { propReader } from "../../core/design/propEvidence";
import { snapshotPayload } from "../../core/export/snapshot";
const files = {
  "Card.tsx": "import React from 'react'; export function Card(){return <div/>}",
  "index.ts": "export {Card} from './Card'",
  "Home.tsx":
    "import {Card as Tile} from './index'; const s='<Tile decoy/>'; export function Home(){return <><Tile title='sensitive' {...args}/><Tile disabled/></>}",
  "Feed.tsx": "import {Card} from './Card';export function Feed(){return <Card compact/>}",
  "Other.tsx":
    "export function Card(){return <div/>} export function Other(){return <Card local/>}",
  "Dynamic.tsx": "const Choice=flag?A:B;export function View(){return <><Choice/><Missing/></>}",
};
it("groups JSX aliases and barrel exports by definition across consumers and preserves separate names and evidence", async () => {
  const graph = await project(files),
    data = reuseMap(graph),
    card = data.rows[0];
  expect(card.definition.file.id).toBe("Card.tsx");
  expect(card.framework?.framework).toBe("React");
  expect(card.sites).toHaveLength(3);
  expect([...card.consumers].sort()).toEqual(["Feed.tsx", "Home.tsx"]);
  expect(
    data.rows.find(
      (g) => g.definition.file.id === "Other.tsx" && g.definition.symbol.name === "Card",
    )?.sites,
  ).toHaveLength(1);
  expect(matchesComponent(card, "Tile")).toBe(true);
  const names = card.sites.map((s) => propReader(graph)(s.ref)).join(" ");
  expect(names).toMatch(/title.*Spread/);
  expect(names).toContain("disabled");
  expect(names).not.toMatch(/decoy|sensitive/);
  expect(data.unknown.map((s) => s.tag)).toEqual(["Choice", "Missing"]);
});
it("preserves evidence when snapshots omit source and reports unavailable static props and disabled indexing", async () => {
  const g = snapshotPayload(await project(files));
  const data = reuseMap(g);
  expect(propReader(g)(data.rows[0].sites[0].ref)).toContain("unavailable");
  expect(data.uses).toBe(4);
  const disabled = await project(files, { options: { includeSymbolEdges: false } });
  expect(reuseMap(disabled).uses).toBe(0);
});
