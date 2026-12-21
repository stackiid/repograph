import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/shared/theme/theme.css";
import "@/shared/ui/ui.css";
import "./gallery.css";
import { ConfirmationProvider } from "@/shared/ui/overlays/Confirmation";
import { Tooltip } from "@/shared/ui/overlays/Tooltip";
import { Gallery } from "./Gallery";
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ConfirmationProvider>
      <Gallery />
      <Tooltip />
    </ConfirmationProvider>
  </StrictMode>,
);
