import { optional } from "../../contracts/guards";
import { validJournal, type Journal } from "../../decisions/records";
import type { GraphFilterState, LayoutMode } from "../../contracts/types";
import { relationshipKinds } from "../../contracts/relationships";
import {
  fields,
  flag,
  oneOf,
  nullable,
  list,
  record,
  text,
  count,
  timestamp,
  positive,
} from "../../contracts/guards";

export interface ViewState {
  filter: GraphFilterState;
  layout: LayoutMode;
  selected: string | null;
  edge: string | null;
}
export interface SavedView extends ViewState {
  name: string;
  notes: string;
  tags: string[];
  updatedAt: string;
}
export interface ViewBook {
  journal?: Journal;
  version: 2;
  revision: number;
  views: SavedView[];
  draft: SavedView | null;
}
export const emptyBook = (): ViewBook => ({ version: 2, revision: 0, views: [], draft: null });
export const viewKey = (id: string) => ["repograph.views", id];
export const isViewKey = (key: IDBValidKey): key is [string, string] =>
  Array.isArray(key) && key.length === 2 && key[0] === "repograph.views" && text(key[1]);
const bounded =
  (max: number) =>
  (v: unknown): v is string =>
    text(v) && v.length <= max;
const named =
  (max: number) =>
  (v: unknown): v is string =>
    bounded(max)(v) && v.trim() === v && !!v;
const token = bounded(16384);
const keys = list(token, 20000);
const validFilter = fields<GraphFilterState>({
  searchQuery: bounded(4096),
  selectedDirectories: keys,
  selectedExtensions: keys,
  enabledRelationshipKinds: list(oneOf(...relationshipKinds), relationshipKinds.length),
  onlyCycles: flag,
  onlyOrphans: flag,
  hideIsolated: flag,
  focusNodeId: nullable(token),
  focusDepth: (n): n is number => positive(n) && n <= 100,
  focusDirection: oneOf("both", "incoming", "outgoing"),
  groupBy: oneOf("folder", "feature", "package"),
  autoGroup: flag,
  collapsedDirectories: keys,
});
const shape = fields<SavedView>({
  name: named(80),
  notes: bounded(4096),
  tags: list(named(40), 12),
  updatedAt: timestamp,
  filter: validFilter,
  layout: oneOf("hierarchical", "directory", "radial", "tree", "circular"),
  selected: nullable(token),
  edge: nullable(token),
});
export const validView = (v: unknown): v is SavedView =>
  shape(v) && !(v.selected && v.edge) && new Set(v.tags).size === v.tags.length;
const validBook = fields<ViewBook>({
  journal: optional(validJournal),
  version: (v): v is 2 => v === 2,
  revision: count,
  views: list(validView, 100),
  draft: nullable(validView),
});

export function readBook(raw: unknown): ViewBook {
  if (raw === undefined) return emptyBook();
  if (record(raw) && raw.version === 1 && Array.isArray(raw.views) && raw.views.length <= 100)
    raw = {
      ...raw,
      version: 2,
      revision: raw.revision ?? 0,
      draft: null,
      views: raw.views.map((view: unknown) =>
        record(view) ? { notes: "", tags: [], edge: null, ...view } : view,
      ),
    };
  if (!validBook(raw) || new Set(raw.views.map((view) => view.name)).size !== raw.views.length)
    throw new Error("Invalid or unsupported saved views. Check names, tags and limits.");
  const names = new Set(raw.views.map((v) => v.name));
  if (raw.journal?.items.some((e) => e.view !== null && !names.has(e.view)))
    throw Error("Linked view no longer exists. Refresh views and retry.");
  if (new Blob([JSON.stringify(raw)]).size > 2 * 1024 * 1024)
    throw new Error("Views and decisions exceed 2 MiB. Remove unused entries or shorten notes.");
  return raw;
}
