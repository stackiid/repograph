import {
  faBoxArchive,
  faCodeBranch,
  faFileImport,
  faFolderOpen,
  faFlask,
} from "@fortawesome/free-solid-svg-icons";
export const sources = [
  { id: "zip", label: "Local ZIP", icon: faBoxArchive },
  { id: "github", label: "GitHub", icon: faCodeBranch },
  { id: "snapshot", label: "Snapshot", icon: faFileImport },
  { id: "saved", label: "Saved", icon: faFolderOpen },
  { id: "demo", label: "Demos", icon: faFlask },
] as const;
export type Method = (typeof sources)[number]["id"];
export const preferred = (saved: number, hash: string): Method =>
  hash === "#saved" || saved > 0 ? "saved" : "zip";
export const routeFile = (name: string): Method =>
  /\.(json|repograph)$/i.test(name) ? "snapshot" : "zip";
