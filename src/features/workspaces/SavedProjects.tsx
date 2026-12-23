import { GraphLoader } from "@/shared/ui/feedback/GraphLoader";
import { Button } from "@/shared/ui/controls/Button";
import { Notification } from "@/shared/ui/feedback/Notification";
import type { SavedView, ViewBook } from "@/core/persistence/views/schema";
import { useEffect, useState } from "react";
import type { SavedWorkspaceRecord } from "@/core/contracts/types";
import { ProjectCard } from "./ProjectCard";
import "./workspaces.css";

export type CatalogStatus = "loading" | "ready" | "error";
export function SavedProjects({
  books,
  savedWorkspaces,
  status,
  reload,
  onOpenSavedWorkspace,
  onDeleteSavedWorkspace,
}: {
  books: Map<string, ViewBook>;
  savedWorkspaces: SavedWorkspaceRecord[];
  status: CatalogStatus;
  reload: () => void;
  onOpenSavedWorkspace: (record: SavedWorkspaceRecord, view?: SavedView) => void;
  onDeleteSavedWorkspace: (id: string) => void;
}) {
  useEffect(() => {
    const focusSaved = () => {
      if (location.hash === "#saved") document.getElementById("saved")?.focus();
    };
    focusSaved();
    window.addEventListener("hashchange", focusSaved);
    return () => window.removeEventListener("hashchange", focusSaved);
  }, []);
  const [offline, setOffline] = useState(!navigator.onLine);
  useEffect(() => {
    const online = () => setOffline(false),
      disconnected = () => setOffline(true);
    window.addEventListener("online", online);
    window.addEventListener("offline", disconnected);
    return () => {
      window.removeEventListener("online", online);
      window.removeEventListener("offline", disconnected);
    };
  }, []);
  return (
    <section id="saved" tabIndex={-1} className="ws-box ws-ui" aria-label="Project dashboard">
      <div className="ws-row">
        <h3>Saved projects · {savedWorkspaces.length}</h3>
        <Button onClick={reload} disabled={status === "loading"}>
          {status === "error" ? "Retry storage" : "Refresh"}
        </Button>
      </div>
      {offline && (
        <Notification as="p" role="status">
          Offline. Local projects and ZIP import work without a network connection.
        </Notification>
      )}
      {status === "loading" ? (
        <Notification as="p" role="status">
          <GraphLoader /> Reading saved projects...
        </Notification>
      ) : status === "error" ? (
        <p>Saved projects unavailable. Check browser storage permissions and retry.</p>
      ) : savedWorkspaces.length === 0 ? (
        <p>
          No saved projects yet. Open a project, then choose Save to keep a copy in this browser.
        </p>
      ) : (
        savedWorkspaces.map((item) => (
          <ProjectCard
            key={item.id}
            item={item}
            open={() => onOpenSavedWorkspace(item)}
            remove={() => onDeleteSavedWorkspace(item.id)}
          >
            <div className="ws-actions">
              <small>Saved views · {books.get(item.id)?.views.length ?? 0}</small>
              {books.get(item.id)?.views.map((v) => (
                <Button key={v.name} onClick={() => onOpenSavedWorkspace(item, v)}>
                  {v.name}
                </Button>
              ))}
              {books.get(item.id)?.draft && <small>Recovery draft available in Saved views</small>}
            </div>
          </ProjectCard>
        ))
      )}
    </section>
  );
}
