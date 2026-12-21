import type { ReactNode } from "react";
import { Drawer } from "@/shared/ui/overlays/Drawer";
export function WorkspaceDrawer({
  side,
  close,
  children,
}: {
  side: "left" | "right";
  close: () => void;
  children: ReactNode;
}) {
  return (
    <Drawer title={side === "left" ? "Project explorer" : "Inspector"} side={side} close={close}>
      {children}
    </Drawer>
  );
}
