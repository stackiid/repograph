import { useLayoutEffect, useRef, type ReactNode } from "react";
import "./viewStrip.css";

/** Keep the chosen view visible without scrolling the dialog or underlying page. */
export function ViewStrip({
  label,
  active,
  children,
}: {
  label: string;
  active: string;
  children: ReactNode;
}) {
  const nav = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = nav.current;
    if (!el) return;
    const reveal = () => {
      const button = el.querySelector('[aria-pressed="true"]');
      if (!button) return;
      const box = el.getBoundingClientRect(),
        item = button.getBoundingClientRect();
      if (item.left < box.left + 6) el.scrollLeft -= box.left + 6 - item.left;
      else if (item.right > box.right - 6) el.scrollLeft += item.right - box.right + 6;
    };
    reveal();
    const resize = new ResizeObserver(reveal);
    resize.observe(el);
    return () => resize.disconnect();
  }, [active]);
  return (
    <nav
      className="ui-views"
      aria-label={label}
      ref={nav}
      onKeyDown={(e) => {
        const buttons = Array.from(e.currentTarget.querySelectorAll("button"));
        const i = buttons.indexOf(e.target as HTMLButtonElement);
        if (i < 0) return;
        const next = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: buttons.length - 1 }[
          e.key
        ];
        if (next === undefined) return;
        e.preventDefault();
        buttons[(next + buttons.length) % buttons.length].focus();
      }}
    >
      {children}
    </nav>
  );
}
