import type { ComponentPropsWithRef } from "react";
export type InputProps = ComponentPropsWithRef<"input">;
export function Input({ type = "text", title, ...props }: InputProps) {
  return <input data-input={type} type={type} data-hint={title} {...props} />;
}
