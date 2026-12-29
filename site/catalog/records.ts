import { pythonProfiles, javascript, multiProfiles } from "../../src/core/technologies/registry";
import { technologyGlyphs } from "../../src/shared/ui/technologyGlyphs";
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

export const python = pythonProfiles.map((t) => ({
  ...t,
  formats: [...new Set([...t.distributions, ...t.modules])],
  engine: "Python · 4.1",
  description: t.hint + ".",
  glyph: technologyGlyphs[t.id].icon,
}));

export const scriptProfiles = javascript.map((t) => ({
  ...t,
  formats: [...new Set([...t.modules, ...t.distributions])],
  engine: "JS and TS · 4.2",
  description: t.hint + ".",
  glyph: technologyGlyphs[t.id].icon,
}));

export const otherProfiles = multiProfiles.map((t) => ({
  ...t,
  formats: [...new Set([...t.modules, ...t.distributions])],
  engine: t.ecosystem + " · 4.3",
  description: (t.kind === "framework" ? "Framework. " : "Library. ") + t.hint + ".",
  glyph: technologyGlyphs[t.id].icon,
}));
