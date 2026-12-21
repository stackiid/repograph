import type { ComponentPropsWithRef } from "react";
export function Link({ title, rel, target, ...props }: ComponentPropsWithRef<"a">) {
  return (
    <a
      data-link=""
      data-hint={title}
      target={target}
      rel={target === "_blank" ? "noopener noreferrer" : rel}
      {...props}
    />
  );
}
