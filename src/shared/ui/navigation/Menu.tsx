import { type ReactNode, useCallback, useId, useLayoutEffect, useRef, useState } from "react";
import { Button } from "../controls/Button";
import { useFloating } from "../overlays/useFloating";

import { Link } from "../controls/Link";
type Action = { label: string; disabled?: boolean } & ({ run: () => void } | { href: string });
export function Menu({ label, items, icon }: { icon?: ReactNode; label: string; items: Action[] }) {
  const anchor = useRef<HTMLButtonElement>(null),
    layer = useRef<HTMLDivElement>(null),
    id = useId();
  const [open, show] = useState(false);
  const close = useCallback(() => show(false), []);
  const enabled = () =>
    Array.from(layer.current?.querySelectorAll<HTMLElement>("button:enabled, a[href]") ?? []);
  useFloating(anchor, layer, open, close);
  useLayoutEffect(() => {
    if (open) enabled()[0]?.focus({ preventScroll: true });
  }, [open]);
  function back() {
    close();
    anchor.current?.focus();
  }
  return (
    <>
      <Button
        ref={anchor}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={open ? id : undefined}
        disabled={!items.some((item) => !item.disabled)}
        onClick={() => show(!open)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            show(true);
          }
        }}
      >
        {icon}
        {label}
      </Button>
      {open && (
        <div
          ref={layer}
          popover="manual"
          id={id}
          role="menu"
          className="ui-popup"
          aria-label={label}
          onKeyDown={(e) => {
            const list = enabled(),
              current = list.findIndex((x) => x === e.target),
              n = list.length;
            if (e.key === "Tab") {
              back();
              return;
            }
            if (e.key === "Escape") {
              e.preventDefault();
              e.stopPropagation();
              back();
              return;
            }
            const index = (
              {
                Home: 0,
                End: n - 1,
                ArrowDown: (current + 1) % n,
                ArrowUp: (current + n - 1) % n,
              } as Record<string, number>
            )[e.key];
            if (index != null) {
              e.preventDefault();
              list[index].focus();
            }
          }}
        >
          {items.map((item) =>
            "href" in item ? (
              <Link
                key={item.label}
                role="menuitem"
                data-button="menu"
                target="_blank"
                tabIndex={-1}
                href={item.disabled ? undefined : item.href}
                aria-disabled={item.disabled || undefined}
                onClick={back}
                onKeyDown={(event) => {
                  if (event.key === " ") {
                    event.preventDefault();
                    event.currentTarget.click();
                  }
                }}
              >
                {item.label}
              </Link>
            ) : (
              <Button
                variant="menu"
                tabIndex={-1}
                role="menuitem"
                disabled={item.disabled}
                key={item.label}
                onClick={() => {
                  back();
                  item.run();
                }}
              >
                {item.label}
              </Button>
            ),
          )}
        </div>
      )}
    </>
  );
}
