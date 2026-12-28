import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { technologyGlyphs } from "@/shared/ui/technologyGlyphs";
import { byId } from "@/core/technologies/registry";
import type { FileNode } from "@/core/contracts/files";
import "./technology.css";

export function TechnologyIcon({ id }: { id: string }) {
  const p = byId.get(id);
  return p ? (
    <span
      className="tech-icon"
      data-technology={id}
      data-kind={p.kind}
      aria-hidden="true"
      title={p.name}
    >
      <FontAwesomeIcon icon={technologyGlyphs[id]} />
    </span>
  ) : null;
}
export function TechnologyMark({ file }: { file: FileNode }) {
  if (!file.technologies?.length) return null;
  const ids = [...new Set(file.technologies.map((f) => f.id))];
  const title = ids.map((id) => byId.get(id)?.name).join(", ");
  return (
    <span className="tech-mini" role="img" aria-label={title} title={title}>
      <TechnologyIcon id={ids[0]} />
      {ids.length > 1 && "+" + (ids.length - 1)}
    </span>
  );
}
