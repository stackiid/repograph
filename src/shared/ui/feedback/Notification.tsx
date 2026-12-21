import type { ComponentPropsWithRef } from "react";
type Props = ComponentPropsWithRef<"div"> & {
  as?: "span" | "div" | "p";
  tone?: "error" | "success" | "notice";
};
export function Notification({ as: Tag = "div", tone = "notice", role, ...props }: Props) {
  return (
    <Tag
      role={role ?? (tone === "error" ? "alert" : "status")}
      data-notice={role === "alert" ? "error" : tone}
      {...props}
    />
  );
}
