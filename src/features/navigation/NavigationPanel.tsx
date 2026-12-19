import { useState } from "react";
import type { Exploration } from "@/core/contracts/types";
import { bookmark, pin, removeBookmark } from "./history";
export function NavigationPanel({
  nav,
  setNav,
  selected,
  ids,
  jump,
  travel,
}: {
  nav: Exploration;
  setNav: (v: Exploration) => void;
  selected: string | null;
  ids: Set<string>;
  jump: (id: string) => void;
  travel: (i: number) => void;
}) {
  const [name, change] = useState(""),
    [editing, edit] = useState<string>(),
    [message, say] = useState("");
  const target = editing ? nav.bookmarks.find((b) => b.name === editing)?.id : selected;
  const link = (id: string, label: string) => (
    <button disabled={!ids.has(id)} onClick={() => jump(id)}>
      {label}
      {ids.has(id) ? "" : " (missing)"}
    </button>
  );
  return (
    <>
      <p>
        Use Save to store this navigation with the workspace on this device. Jumps reveal hidden
        files by opening groups or clearing conflicting filters.
      </p>
      <h3>{selected || "Select a file first"}</h3>
      {selected && (
        <button
          disabled={nav.pins.length >= 100 && !nav.pins.includes(selected)}
          onClick={() => setNav(pin(nav, selected))}
        >
          {nav.pins.includes(selected) ? "Unpin selection" : "Pin selection"}
        </button>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!target) return;
          const next = bookmark(nav, target, name, editing);
          if (next === nav) {
            say("Enter a unique name. Up to 100 bookmarks.");
            return;
          }
          // The submit button becomes disabled on success. Retain keyboard focus in the dialog.
          e.currentTarget.querySelector("input")?.focus();
          setNav(next);
          say(editing ? "Bookmark renamed" : "Bookmark added");
          edit(undefined);
          change("");
        }}
      >
        <label>
          Bookmark name
          <input maxLength={80} value={name} onChange={(e) => change(e.target.value)} />
        </label>
        <button disabled={!target || !name.trim()}>{editing ? "Save name" : "Add bookmark"}</button>
        {editing && (
          <button
            type="button"
            onClick={() => {
              edit(undefined);
              change("");
            }}
          >
            Cancel rename
          </button>
        )}
      </form>
      <p role="status">{message}</p>
      <h3>Bookmarks ({nav.bookmarks.length}/100)</h3>
      {nav.bookmarks.map((b) => (
        <div className="explore-row" key={b.name}>
          {link(b.id, b.name + " · " + b.id)}
          <button
            aria-label={"Rename " + b.name}
            onClick={(e) => {
              edit(b.name);
              change(b.name);
              e.currentTarget.closest("section")?.querySelector("input")?.focus();
            }}
          >
            Rename
          </button>
          <button
            aria-label={"Remove " + b.name}
            onClick={() => {
              setNav(removeBookmark(nav, b.name));
              if (editing === b.name) {
                edit(undefined);
                change("");
              }
              say("Bookmark removed");
            }}
          >
            Remove
          </button>
        </div>
      ))}
      <h3>Pins ({nav.pins.length}/100)</h3>
      {nav.pins.map((id) => (
        <div className="explore-row" key={id}>
          {link(id, id)}
          <button onClick={() => setNav(pin(nav, id))}>Unpin</button>
        </div>
      ))}
      <h3>History ({nav.history.length}/100)</h3>
      {nav.history.length > 0 && (
        <button onClick={() => setNav({ ...nav, history: [], cursor: 0 })}>Clear history</button>
      )}
      {nav.history
        .map((id, i) => (
          <div key={i}>
            <button
              disabled={!ids.has(id)}
              aria-current={i === nav.cursor ? "step" : undefined}
              onClick={() => travel(i)}
            >
              {i + 1}. {id} {i === nav.cursor ? "(current)" : ""}
            </button>
          </div>
        ))
        .reverse()}
    </>
  );
}
