import { fields, nullable, list, oneOf, text, timestamp } from "../contracts/guards";
import { normalizeRepoPath } from "../archive/pathUtils";
export type Decision = {
  id: string;
  kind: "Decision" | "Note";
  title: string;
  body: string;
  module: string | null;
  view: string | null;
  updatedAt: string;
};
export type Journal = { version: 1; items: Decision[] };
const name = (v: unknown): v is string =>
  text(v) && v.trim() === v && !!v && v.length <= 120 && !/[\r\n\u0000]/.test(v);
export const validDecision = fields<Decision>({
  id: (v): v is string => text(v) && /^entry-[1-9]\d{0,15}$/.test(v),
  kind: oneOf("Decision", "Note"),
  title: name,
  body: (v): v is string => text(v) && !!v.trim() && v.length <= 16384 && !v.includes("\0"),
  module: nullable((v): v is string => {
    if (!text(v)) return false;
    const check = normalizeRepoPath(v);
    return check.safe && check.normalized === v;
  }),
  view: nullable((v): v is string => text(v) && v.length <= 80 && v.trim() === v && !!v),
  updatedAt: timestamp,
});
const shape = fields<Journal>({ version: (v): v is 1 => v === 1, items: list(validDecision, 100) });
export function validJournal(v: unknown): v is Journal {
  return shape(v) && new Set(v.items.map((x) => x.id)).size === v.items.length;
}
export type JournalChange =
  | { kind: "record"; entry: Decision; editing: boolean }
  | { kind: "remove-record"; id: string };
export function amend(journal: Journal | undefined, change: JournalChange): Journal {
  const items = journal?.items ?? [];
  if (change.kind === "remove-record") {
    if (!items.some((x) => x.id === change.id)) throw Error("Entry no longer exists.");
    return { version: 1, items: items.filter((x) => x.id !== change.id) };
  }
  const e = change.entry;
  if (!validDecision(e)) throw Error("Provide a title and Markdown text with valid links.");
  if (items.some((x) => x.id === e.id) !== change.editing)
    throw Error("Entry changed. Reopen the project.");
  if (!change.editing && items.length >= 100)
    throw Error("Each project supports up to 100 entries.");
  return { version: 1, items: [e, ...items.filter((x) => x.id !== e.id)] };
}
export function relink(j: Journal, from: string, to: string | null): Journal {
  return {
    version: 1,
    items: j.items.map((item) => (item.view === from ? { ...item, view: to } : item)),
  };
}
export function findEntries(items: Decision[], term: string) {
  const q = term.toLowerCase().trim();
  return items.filter((x) =>
    [x.kind, x.title, x.body, x.module, x.view].some((s) => s?.toLowerCase().includes(q)),
  );
}
