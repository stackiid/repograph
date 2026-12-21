import type { ComponentPropsWithRef } from "react";
type Props = ComponentPropsWithRef<"div"> & { active: boolean; disabled?: boolean };
export function FileDrop({ active, disabled, onDrop, onDragOver, onClick, ...props }: Props) {
  return (
    <div
      role="group"
      data-drop={active ? "active" : "ready"}
      aria-disabled={disabled || undefined}
      onClick={(e) => {
        if (!disabled && !(e.target instanceof Element && e.target.closest("button,input,a")))
          onClick?.(e);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) onDragOver?.(e);
      }}
      onDrop={(e) => {
        e.preventDefault();
        if (!disabled) onDrop?.(e);
      }}
      {...props}
    />
  );
}
