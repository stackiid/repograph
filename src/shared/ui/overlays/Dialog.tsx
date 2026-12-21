import type { ComponentPropsWithRef } from "react";
export function Dialog(props: ComponentPropsWithRef<"div">) {
  return <div role="dialog" aria-modal="true" data-dialog="" {...props} />;
}
