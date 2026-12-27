import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faErlang,
  faJulia,
  faSwift,
  faRProject,
  faRust,
  faPhp,
  faGolang,
  faJava,
  faJs,
  faPython,
  faTypescript,
} from "@fortawesome/free-brands-svg-icons";
import { faDatabase, faTerminal } from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import type { LanguageId } from "@/core/contracts/types";
import { languageProfile } from "@/core/languages/catalog";
import type { ReactNode } from "react";
import "./language-icon.css";
const glyphs: Partial<Record<LanguageId, IconDefinition>> = {
  erlang: faErlang,
  julia: faJulia,
  swift: faSwift,
  r: faRProject,
  rust: faRust,
  go: faGolang,
  php: faPhp,
  java: faJava,
  javascript: faJs,
  python: faPython,
  typescript: faTypescript,
  sql: faDatabase,
  shell: faTerminal,
};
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
