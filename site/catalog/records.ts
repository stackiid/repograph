import { findFormats } from "../../src/features/project-import/formatGuideIndex";
import { adapterFor } from "../../src/core/parsers/adapterRegistry";
import { glyphs } from "../../src/shared/ui/languageGlyphs";

// Evaluated by the site builder. Only the text and marks are sent to the browser.
export const languages = findFormats("").map(({ p, ext, names }) => {
  const adapter = adapterFor(p.id);
  if (!adapter) throw Error("Missing adapter for " + p.id);
  const engine = p.rules ? "Static rules" : adapter.id === "babel-js-ts" ? "Babel" : "Lezer";
  return {
    id: p.id,
    name: p.name,
    badge: p.badge,
    glyph: glyphs[p.id]?.icon,
    engine,
    formats: [...new Set([...names, ...ext])],
    description: adapter.limitations,
  };
});
