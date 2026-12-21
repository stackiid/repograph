import { Button } from "@/shared/ui/controls/Button";
import { useState, type ReactNode } from "react";
export function PagedList<T>({
  items,
  render,
  empty = "No matches.",
  size = 40,
}: {
  items: readonly T[];
  render: (v: T, i: number) => ReactNode;
  empty?: string;
  size?: number;
}) {
  const [limit, more] = useState(size);
  return items.length ? (
    <>
      {items.slice(0, limit).map(render)}
      {items.length > limit && (
        <Button className="ar-button" onClick={() => more(limit + size)}>
          Show more ({items.length - limit} remaining)
        </Button>
      )}
    </>
  ) : (
    <p className="ar-note">{empty}</p>
  );
}
