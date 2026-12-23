import { GraphLoader } from "../feedback/GraphLoader";
import type { ComponentPropsWithRef } from "react";
export type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: "default" | "primary" | "quiet" | "danger" | "icon" | "tab" | "menu" | "row";
  busy?: boolean;
};
// A caller-supplied type is kept for submit/reset and form association.
export function Button({
  variant = "default",
  type = "button",
  busy,
  disabled,
  title,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || props["aria-busy"]}
      data-button={variant}
      data-hint={title}
    >
      {busy && <GraphLoader />}
      {children}
    </button>
  );
}
