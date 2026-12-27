import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { glyphs } from "./languageGlyphs";
import type { LanguageId } from "@/core/contracts/types";
import { languageProfile } from "@/core/languages/catalog";
import type { ReactNode } from "react";
import "./language-icon.css";
export function LanguageIcon({ id, fallback = null }: { id: LanguageId; fallback?: ReactNode }) {
  const p = languageProfile(id);
  if (!p) return fallback;
  const glyph = glyphs[p.id];
  return (
    <span
      className="language-icon"
      data-language={p.id}
      data-letter={!glyph || undefined}
      title={p.name}
      aria-hidden="true"
    >
      {glyph ? <FontAwesomeIcon icon={glyph} /> : p.badge}
    </span>
  );
}
