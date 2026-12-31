import {
  faBoxArchive,
  faCodeBranch,
  faFileImport,
  faFolderOpen,
  faFlask,
} from "@fortawesome/free-solid-svg-icons";
const all = [
  { id: "zip", label: "Local ZIP", icon: faBoxArchive },
  ...(import.meta.env.MODE === "private"
    ? []
    : ([{ id: "github", label: "GitHub", icon: faCodeBranch }] as const)),
  { id: "snapshot", label: "Snapshot", icon: faFileImport },
  { id: "saved", label: "Saved", icon: faFolderOpen },
  { id: "demo", label: "Demos", icon: faFlask },
] as const;
export const sources = all;
export type Method = (typeof all)[number]["id"];
export const preferred = (saved: number, hash: string): Method =>
  import.meta.env.MODE !== "private" && hash === "#github"
    ? "github"
    : hash === "#saved" || saved > 0
      ? "saved"
      : "zip";
export const routeFile = (name: string): Method =>
  /\.(json|repograph)$/i.test(name) ? "snapshot" : "zip";
