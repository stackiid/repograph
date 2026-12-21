import type { ComponentPropsWithRef } from "react";
export function TextArea({ title, ...props }: ComponentPropsWithRef<"textarea">) {
  return <textarea data-input="multiline" data-hint={title} {...props} />;
}
