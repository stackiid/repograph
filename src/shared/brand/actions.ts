import {
  faCodeBranch,
  faLock,
  faMoon,
  faSliders,
  faSun,
  faFileArchive,
  faFolderOpen,
} from "@fortawesome/free-solid-svg-icons";

// Action names are independent of the selected glyph set.
export const actions = {
  repository: faCodeBranch,
  privacy: faLock,
  dark: faMoon,
  light: faSun,
  settings: faSliders,
  zip: faFileArchive,
  browse: faFolderOpen,
} as const;
