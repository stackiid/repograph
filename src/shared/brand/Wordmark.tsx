import { BrandMark } from "./BrandMark";
import "./brand.css";

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className={compact ? "rg-wordmark rg-small" : "rg-wordmark"}>
      <BrandMark size={compact ? 20 : 32} />
      RepoGraph
    </span>
  );
}
