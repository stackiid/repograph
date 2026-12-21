import type { ComponentPropsWithRef } from "react";
export function ScrollArea(props: ComponentPropsWithRef<"div">) {
  return <div data-scroll="" {...props} />;
}
