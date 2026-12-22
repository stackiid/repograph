import type { ComponentPropsWithRef } from "react";
import { faCheck } from "@fortawesome/free-solid-svg-icons";
const [width, height, , , path] = faCheck.icon;
const checkMark = {
  "--check-mark": `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><path d="${path}"/></svg>`)}")`,
} as React.CSSProperties;
export type InputProps = ComponentPropsWithRef<"input">;
export function Input({ type = "text", title, ...props }: InputProps) {
  return (
    <input
      data-input={type}
      type={type}
      data-hint={title}
      {...props}
      style={type === "checkbox" ? { ...checkMark, ...props.style } : props.style}
    />
  );
}
