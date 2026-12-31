import { layouts } from "@/core/graph/layoutEngine";
import type { LayoutMode } from "@/core/contracts/types";
import type { Explorer } from "../navigation/useExplorer";
import type { InsightTab } from "../insights/InsightsDialog";
export interface Command {
  id: string;
  label: string;
  alias?: string;
  run: () => void;
}
export function register(actions: readonly Command[]) {
  const ids = new Set<string>(),
    aliases = new Set<string>();
  for (const a of actions) {
    if (!a.id || ids.has(a.id) || !a.label.trim()) throw new Error("Duplicate or empty command");
    ids.add(a.id);
    if (a.alias) {
      if (!/^\/[a-z]+$/.test(a.alias) || aliases.has(a.alias))
        throw new Error("Invalid or conflicting shortcut");
      aliases.add(a.alias);
    }
  }
  return actions;
}
export function matches(a: Command, query: string) {
  const q = query.trim().toLowerCase();
  return q.startsWith("/") ? a.alias?.startsWith(q) : a.label.toLowerCase().includes(q);
}
type Shared = { theme: () => void; settings: () => void };
function common(x: Shared): Command[] {
  return [
    {
      id: "settings",
      label: "Settings, personalization and privacy",
      alias: "/settings",
      run: x.settings,
    },
    { id: "theme", label: "Toggle dark or light theme", alias: "/theme", run: x.theme },
  ];
}
export function landingCommands(
  x: Shared & {
    zip: () => void;
    snapshot: () => void;
    demo: () => void;
    guide: () => void;
    github?: () => void;
    cancel?: () => void;
  },
) {
  const available: Command[] = x.cancel
    ? [{ id: "cancel", label: "Cancel current analysis", alias: "/cancel", run: x.cancel }]
    : [
        { id: "zip", label: "Import local project ZIP", alias: "/zip", run: x.zip },
        {
          id: "snapshot",
          label: "Import JSON or RepoGraph snapshot",
          alias: "/snapshot",
          run: x.snapshot,
        },
        { id: "sample", label: "Open isolated demo project", alias: "/demo", run: x.demo },
        { id: "guide", label: "Restart the first-use guide", alias: "/guide", run: x.guide },
        ...(import.meta.env.MODE !== "private" && x.github
          ? [{ id: "github", label: "Focus public GitHub import", alias: "/github", run: x.github }]
          : []),
      ];
  return register([...available, ...common(x)]);
}
export function projectCommands(
  x: Shared & {
    folder?: { refresh: () => void; changes: () => void };
    explorer: Explorer;
    layout: (mode: LayoutMode) => void;
    importProject: () => void;
    search: () => void;
    architecture: () => void;
    insight: (tab: InsightTab) => void;
    save: () => void;
    export: () => void;
    source?: () => void;
  },
) {
  const e = x.explorer;
  return register([
    { id: "search", label: "Search project code", alias: "/search", run: x.search },
    {
      id: "architecture",
      label: "Analyze project architecture",
      alias: "/analysis",
      run: x.architecture,
    },
    {
      id: "profiles",
      label: "Run and manage analysis profiles",
      alias: "/profiles",
      run: () => x.insight("Profiles"),
    },
    {
      id: "decisions",
      label: "Architecture decisions and Markdown notes",
      alias: "/decisions",
      run: () => x.insight("Decisions"),
    },
    {
      id: "design",
      label: "Design system component relationships",
      alias: "/design",
      run: () => x.insight("Design system"),
    },
    {
      id: "extensions",
      label: "Review local extensions and overlays",
      alias: "/extensions",
      run: () => x.insight("Extensions"),
    },
    {
      id: "insights",
      label: "Project insights and change impact",
      alias: "/impact",
      run: () => x.insight("Impact"),
    },
    {
      id: "save",
      label: "Choose how to save this workspace",
      alias: "/save",
      run: x.save,
    },
    { id: "export", label: "Export graph, report or snapshot", alias: "/export", run: x.export },
    {
      id: "import",
      label: "Return to import another project",
      alias: "/import",
      run: x.importProject,
    },
    ...(x.folder
      ? [
          {
            id: "refresh-folder",
            label: "Refresh folder",
            alias: "/refresh",
            run: x.folder.refresh,
          },
          { id: "changes", label: "Review changes", alias: "/changes", run: x.folder.changes },
        ]
      : []),
    {
      id: "evidence",
      label: "Reveal relationship evidence",
      alias: "/evidence",
      run: () => e.show("Evidence"),
    },
    {
      id: "tests",
      label: "Show affected test candidates",
      alias: "/tests",
      run: () => x.insight("Tests"),
    },
    ...(e.nav.cursor > 0
      ? [
          {
            id: "previous",
            label: "Previous selection",
            alias: "/previous",
            run: () => e.travel(e.nav.cursor - 1),
          },
        ]
      : []),
    ...common(x),
    {
      id: "help",
      label: "Show keyboard shortcut help",
      alias: "/help",
      run: () => e.show("Shortcuts"),
    },
    {
      id: "nav",
      label: "Manage bookmarks, pinned files and history",
      alias: "/history",
      run: () => e.show("Navigation"),
    },
    {
      id: "legend",
      label: "Explain graph symbols in legend",
      alias: "/legend",
      run: () => e.show("Legend"),
    },
    {
      id: "appearance",
      label: "Customize graph appearance",
      alias: "/view",
      run: () => e.show("Appearance"),
    },
    { id: "reset", label: "Reset active graph filters and focus", alias: "/reset", run: e.reset },
    ...(e.selected
      ? [{ id: "fit", label: "Fit selection in viewport", alias: "/fit", run: e.fit }]
      : []),
    ...(x.source
      ? [{ id: "source", label: "Preview selected source", alias: "/source", run: x.source }]
      : []),
    ...(Object.keys(layouts) as LayoutMode[]).map((k) => ({
      id: "layout-" + k,
      label: "Switch layout to " + layouts[k],
      alias: "/" + k,
      run: () => x.layout(k),
    })),
    ...e.nav.bookmarks
      .filter((b) => e.ids.has(b.id))
      .map((b) => ({
        id: "bookmark-" + b.name,
        label: "Open bookmark " + b.name,
        run: () => e.jump(b.id),
      })),
  ]);
}
