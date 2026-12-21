import { useLayoutEffect, useRef, type RefObject } from "react";
import { createPortal } from "react-dom";
import type { Item } from "./options";
import { useFloating } from "../overlays/useFloating";
type Props = {
  id: string;
  anchor: RefObject<HTMLButtonElement | null>;
  items: Item[];
  index: number;
  selected: number;
  choose: (i: number) => void;
  close: () => void;
};
export function Listbox({ id, anchor, items, index, selected, choose, close }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useFloating(anchor, ref, true, close);
  useLayoutEffect(() => {
    const item = ref.current?.children[index] as HTMLElement | undefined;
    item?.scrollIntoView({ block: "nearest" });
  }, [index]);
  const parent = anchor.current?.closest('[role="dialog"],dialog') ?? document.body;
  return createPortal(
    <div
      ref={ref}
      role="listbox"
      id={id}
      aria-labelledby={anchor.current?.id}
      className="ui-popup"
      popover="manual"
      onMouseDown={(e) => e.preventDefault()}
      onClick={(e) => e.stopPropagation()}
    >
      {items.map(({ value, label, disabled }, i) => (
        <div
          role="option"
          id={id + "-" + i}
          key={i}
          data-value={value}
          aria-selected={i === selected}
          data-active={i === index || undefined}
          aria-disabled={disabled || undefined}
          onClick={() => choose(i)}
        >
          <span>{label}</span>
          {i === selected && <i aria-hidden="true" />}
        </div>
      ))}
    </div>,
    parent,
  );
}
