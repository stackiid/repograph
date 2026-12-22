import type { ComponentPropsWithRef } from "react";
import { nextTab } from "./tabKeys";
export function Tabs({ onKeyDown, ...props }: ComponentPropsWithRef<"div">) {
  return (
    <div
      {...props}
      role="tablist"
      data-tabs=""
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented) return;
        const items = [
          ...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'),
        ];
        const vertical = props["aria-orientation"] === "vertical";
        const index = nextTab(
          vertical && e.key === "ArrowUp"
            ? "ArrowLeft"
            : vertical && e.key === "ArrowDown"
              ? "ArrowRight"
              : e.key,
          items.findIndex((el) => el === e.target),
          items.length,
        );
        if (index == null) return;
        e.preventDefault();
        items[index].focus();
        items[index].click();
      }}
    />
  );
}
