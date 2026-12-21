import type { ComponentPropsWithRef } from "react";
export function Disclosure(props: ComponentPropsWithRef<"details">) {
  return <details data-disclosure="" {...props} />;
}
