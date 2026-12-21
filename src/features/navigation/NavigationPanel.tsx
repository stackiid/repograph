import { Button } from "@/shared/ui/controls/Button";
import { Form } from "@/shared/ui/controls/Form";
import { Input } from "@/shared/ui/controls/Input";
import { Notification } from "@/shared/ui/feedback/Notification";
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
    <Button disabled={!ids.has(id)} onClick={() => jump(id)}>
      {label}
      {ids.has(id) ? "" : " (missing)"}
    </Button>
  );
  return (
    <>
      <p>
        Use Save to store this navigation with the workspace on this device. Jumps reveal hidden
        files by opening groups or clearing conflicting filters.
      </p>
      <h3>{selected || "Select a file first"}</h3>
      {selected && (
        <Button
          disabled={nav.pins.length >= 100 && !nav.pins.includes(selected)}
          onClick={() => setNav(pin(nav, selected))}
        >
          {nav.pins.includes(selected) ? "Unpin selection" : "Pin selection"}
        </Button>
      )}
      <Form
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
          <Input maxLength={80} value={name} onChange={(e) => change(e.target.value)} />
        </label>
        <Button type="submit" disabled={!target || !name.trim()}>
          {editing ? "Save name" : "Add bookmark"}
        </Button>
        {editing && (
          <Button
            type="button"
            onClick={() => {
              edit(undefined);
              change("");
            }}
          >
            Cancel rename
          </Button>
        )}
      </Form>
      <Notification as="p" role="status">
        {message}
      </Notification>
      <h3>Bookmarks ({nav.bookmarks.length}/100)</h3>
      {nav.bookmarks.map((b) => (
        <div className="explore-row" key={b.name}>
          {link(b.id, b.name + " · " + b.id)}
          <Button
            aria-label={"Rename " + b.name}
            onClick={(e) => {
              edit(b.name);
              change(b.name);
              e.currentTarget.closest("section")?.querySelector("input")?.focus();
            }}
          >
            Rename
          </Button>
          <Button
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
          </Button>
        </div>
      ))}
      <h3>Pins ({nav.pins.length}/100)</h3>
      {nav.pins.map((id) => (
        <div className="explore-row" key={id}>
          {link(id, id)}
          <Button onClick={() => setNav(pin(nav, id))}>Unpin</Button>
        </div>
      ))}
      <h3>History ({nav.history.length}/100)</h3>
      {nav.history.length > 0 && (
        <Button onClick={() => setNav({ ...nav, history: [], cursor: 0 })}>Clear history</Button>
      )}
      {nav.history
        .map((id, i) => (
          <div key={i}>
            <Button
              disabled={!ids.has(id)}
              aria-current={i === nav.cursor ? "step" : undefined}
              onClick={() => travel(i)}
            >
              {i + 1}. {id} {i === nav.cursor ? "(current)" : ""}
            </Button>
          </div>
        ))
        .reverse()}
    </>
  );
}
