import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { ConfirmationProvider } from "./shared/ui/overlays/Confirmation";
import { Tooltip } from "./shared/ui/overlays/Tooltip";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ConfirmationProvider>
      <App />
      <Tooltip />
    </ConfirmationProvider>
  </StrictMode>,
);
