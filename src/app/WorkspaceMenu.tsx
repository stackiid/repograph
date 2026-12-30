import { coverageURL } from "@/shared/brand/coverageURL";
import { Menu } from "@/shared/ui/navigation/Menu";
import { Button } from "@/shared/ui/controls/Button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFolderOpen,
  faMagnifyingGlass,
  faCircleInfo,
  faEllipsis,
  faGear,
} from "@fortawesome/free-solid-svg-icons";
import { layouts } from "@/core/graph/layoutEngine";
import type { LayoutMode } from "@/core/contracts/types";

type Props = {
  wide: boolean;
  theme: string;
  importAnother: () => void;
  architecture: () => void;
  settings: () => void;
  toggleTheme: () => void;
  reset: () => void;
  files: () => void;
  search: () => void;
  inspect: () => void;
  hasSelection: boolean;
  layout: (name: LayoutMode) => void;
};
export function WorkspaceMenu(p: Props) {
  const menu = (
    <Menu
      label="More"
      icon={<FontAwesomeIcon icon={faEllipsis} />}
      items={[
        { label: "Import Another", run: p.importAnother },
        { label: "Architecture health", run: p.architecture },
        { label: "Open analysis limits and privacy settings", run: p.settings },
        {
          label: "Switch to " + (p.theme === "dark" ? "light" : "dark") + " theme",
          run: p.toggleTheme,
        },
        ...(import.meta.env.MODE === "private"
          ? []
          : [{ label: "Coverage (new tab)", href: coverageURL() }]),
        ...(p.wide
          ? [{ label: "Reset pane layout", run: p.reset }]
          : Object.entries(layouts).map(([name, title]) => ({
              label: "Layout · " + title,
              run: () => p.layout(name as LayoutMode),
            }))),
      ]}
    />
  );
  if (p.wide) return menu;
  return (
    <nav className="pocket-dock" aria-label="Workspace tools">
      <Button aria-label="Open file tree drawer" onClick={p.files}>
        <FontAwesomeIcon icon={faFolderOpen} />
        Files
      </Button>
      <Button onClick={p.search}>
        <FontAwesomeIcon icon={faMagnifyingGlass} />
        Search
      </Button>
      <Button onClick={p.inspect} aria-haspopup="dialog" data-ready={p.hasSelection}>
        <FontAwesomeIcon icon={faCircleInfo} />
        Inspect
      </Button>
      <Button onClick={p.settings} aria-haspopup="dialog">
        <FontAwesomeIcon icon={faGear} />
        Settings
      </Button>
      {menu}
    </nav>
  );
}
