import type { Exploration } from "@/core/contracts/types";
export const emptyNavigation = (): Exploration => ({
  history: [],
  cursor: 0,
  pins: [],
  bookmarks: [],
});
export function restoreNavigation(ids: Set<string>, saved?: Exploration): Exploration {
  if (!saved) return emptyNavigation();
  const valid = (id: string) => ids.has(id);
  const history = saved.history.filter(valid);
  const cursor = Math.max(0, saved.history.slice(0, saved.cursor + 1).filter(valid).length - 1);
  const names = new Set<string>();
  const bookmarks = saved.bookmarks.filter(({ name }) => {
    if (names.has(name)) return false;
    names.add(name);
    return true;
  });
  return { history, cursor, bookmarks, pins: [...new Set(saved.pins)] };
}
export function visit(nav: Exploration, id: string): Exploration {
  if (nav.history[nav.cursor] === id) return nav;
  const history = [...nav.history.slice(0, nav.cursor + 1), id].slice(-100);
  return { ...nav, history, cursor: history.length - 1 };
}
export function pin(nav: Exploration, id: string): Exploration {
  const pins = nav.pins;
  if (pins.includes(id)) return { ...nav, pins: pins.filter((p) => p !== id) };
  return pins.length < 100 ? { ...nav, pins: [...pins, id] } : nav;
}
export function bookmark(nav: Exploration, id: string, name: string, rename?: string): Exploration {
  name = name.trim();
  if (!name || name.length > 80 || nav.bookmarks.some((b) => b.name !== rename && b.name === name))
    return nav;
  if (rename)
    return {
      ...nav,
      bookmarks: nav.bookmarks.map((b) => (b.name === rename ? { ...b, name } : b)),
    };
  if (nav.bookmarks.length >= 100) return nav;
  return { ...nav, bookmarks: [...nav.bookmarks, { id, name }] };
}
export const removeBookmark = (nav: Exploration, name: string) => ({
  ...nav,
  bookmarks: nav.bookmarks.filter((b) => b.name !== name),
});
export function paletteShortcut(event: KeyboardEvent) {
  if (
    event.defaultPrevented ||
    event.isComposing ||
    event.altKey ||
    event.shiftKey ||
    event.repeat ||
    event.metaKey === event.ctrlKey ||
    event.key.toLowerCase() !== "k"
  )
    return false;
  const el = event.target;
  return (
    !(
      el instanceof HTMLElement &&
      (el.isContentEditable ||
        el.closest(
          'input,textarea,select,[contenteditable],[role="textbox"],[role="searchbox"],[role="combobox"]',
        ))
    ) && !document.querySelector('[role="dialog"]')
  );
}
