import { transaction, storageFailure } from "../database";
import { record } from "../../contracts/guards";
import { readBook, viewKey, type ViewBook } from "./schema";
import { revise, type Change } from "./actions";

export function writeChange(id: string, revision: number, change: Change) {
  return transaction<ViewBook>("readwrite", (store, done, abort) => {
    const project = store.getKey(id),
      key = viewKey(id);
    const req = store.get(key);
    req.onsuccess = () => {
      try {
        if (project.result !== id)
          throw new Error("Save this project first. It may have been deleted in another tab.");
        const raw: unknown = req.result;
        if (raw !== undefined && (!record(raw) || !record(raw.book)))
          throw new Error("Cannot overwrite damaged views.");
        const book = readBook(record(raw) ? raw.book : undefined);
        if (book.revision !== revision)
          throw new Error(
            "Saved views changed in another tab. Refresh the project list and retry.",
          );
        const next = revise(book, change);
        store.put({ id: key, book: next });
        done(next);
      } catch (err) {
        abort(err instanceof Error && !(err instanceof DOMException) ? err : storageFailure(err));
      }
    };
  });
}
