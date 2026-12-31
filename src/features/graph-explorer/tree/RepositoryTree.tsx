import { LanguageIcon } from "@/shared/ui/LanguageIcon";
import {
  memo,
  useLayoutEffect,
  useRef,
  useCallback,
  useMemo,
  useState,
  type KeyboardEvent,
  type CSSProperties,
} from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronRight,
  faCompressAlt,
  faExpandAlt,
  faFolder,
  faFolderOpen,
  faSyncAlt,
  faAnglesDown,
  faAnglesUp,
} from "@fortawesome/free-solid-svg-icons";
import { Button } from "@/shared/ui/controls/Button";
import { IconButton } from "@/shared/ui/controls/IconButton";
import { CATEGORY_VISUAL_META } from "@/shared/ui/IconMeta";
import type { FolderRecord, GraphFilterState } from "@/core/contracts/types";
import { branches, visibleEntries } from "./branches";
import "./tree.css";

type Props = {
  folders: FolderRecord[];
  filter: GraphFilterState;
  selected: string | null;
  select: (id: string) => void;
  fold: (dir: string) => void;
  expanded: Record<string, boolean>;
  change: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
};
export function RepositoryTree({
  folders,
  filter,
  selected,
  select,
  fold,
  expanded,
  change,
}: Props) {
  const callbacks = useRef({ select, fold });
  useLayoutEffect(() => {
    callbacks.current = { select, fold };
  }, [select, fold]);
  const choose = useCallback((id: string) => callbacks.current.select(id), []);
  const toggle = useCallback((dir: string) => callbacks.current.fold(dir), []);
  const [limit, more] = useState(150);
  const root = useMemo(() => branches(folders, limit), [folders, limit]);
  const rows = useMemo(() => visibleEntries(root, expanded), [root, expanded]);
  function move(e: KeyboardEvent<HTMLDivElement>) {
    if (
      !(e.target instanceof HTMLElement) ||
      !e.target.matches("[data-entry]") ||
      e.altKey ||
      e.metaKey ||
      e.ctrlKey
    )
      return;
    const items = [
      ...e.currentTarget.querySelectorAll<HTMLButtonElement>("[data-entry]"),
    ];
    let i = items.indexOf(e.target as HTMLButtonElement);
    if (i < 0) return;
    const row = rows[i];
    switch (e.key) {
      case "Home":
        i = 0;
        break;
      case "End":
        i = rows.length - 1;
        break;
      case "ArrowDown":
        i++;
        break;
      case "ArrowUp":
        i--;
        break;
      case "ArrowRight":
        if ("children" in row.item) {
          if (!row.open) items[i].click();
          else i++;
        }
        break;
      case "ArrowLeft":
        if (row.open) items[i].click();
        else if (row.depth) while (i > 0 && rows[i].depth >= row.depth) i--;
        break;
      default:
        return;
    }
    e.preventDefault();
    items[i]?.focus();
  }
  const folded = rows.length === 1 && !rows[0].open;
  return (
    <div className="explorer-tree" onKeyDown={move}>
      <div className="tree-head">
        <span>Repository Tree ({root.count})</span>
        <IconButton
          className="collapse-tree"
          aria-label={folded ? "Expand folders" : "Collapse folders"}
          title={folded ? "Expand folders" : "Collapse folders"}
          onClick={() => change(folded ? {} : { ".": false })}
        >
          <FontAwesomeIcon icon={folded ? faAnglesDown : faAnglesUp} />
        </IconButton>
      </div>
      {root.count > limit && (
        <Button className="tree-more" onClick={() => more(limit + 150)}>
          Show 150 more files
        </Button>
      )}
      {root.count === 0 ? (
        <p className="tree-empty">No files match this search.</p>
      ) : (
        rows.map(({ item, depth, open }) => {
          const dir = "children" in item;
          const current = !dir && selected === item.id;
          const grouped =
            dir &&
            filter.groupBy === "folder" &&
            filter.collapsedDirectories.includes(item.path);
          return (
            <Entry
              key={(dir ? "d:" : "f:") + item.path}
              item={item}
              depth={depth}
              open={open}
              current={current}
              grouped={grouped}
              select={choose}
              fold={toggle}
              change={change}
            />
          );
        })
      )}
    </div>
  );
}

const Entry = memo(
  ({
    item,
    depth,
    open,
    current,
    grouped,
    select,
    fold,
    change,
  }: ReturnType<typeof visibleEntries>[number] &
    Pick<Props, "select" | "fold" | "change"> & {
      current: boolean;
      grouped: boolean;
    }) => {
    const dir = "children" in item;
    return (
      <div
        key={(dir ? "d:" : "f:") + item.path}
        className="tree-line"
        data-depth={depth}
        data-selected={current || undefined}
        style={{ "--depth": Math.min(depth, 7) } as CSSProperties}
      >
        <Button
          variant="row"
          data-entry=""
          data-file={!dir ? item.id : undefined}
          className="tree-entry"
          aria-expanded={dir ? open : undefined}
          aria-current={current || undefined}
          title={item.path === "." ? "Repository root" : item.path}
          onClick={() =>
            dir
              ? change((prev) => ({ ...prev, [item.path]: !open }))
              : select(item.id)
          }
        >
          {dir ? (
            <>
              <FontAwesomeIcon
                className="branch-toggle"
                icon={faChevronRight}
              />
              <FontAwesomeIcon
                className="tree-folder"
                icon={open ? faFolderOpen : faFolder}
              />
            </>
          ) : (
            <LanguageIcon
              id={item.language}
              fallback={
                <FontAwesomeIcon
                  className="tree-file"
                  icon={CATEGORY_VISUAL_META[item.category].icon}
                  style={{
                    color: CATEGORY_VISUAL_META[item.category].accentColorVar,
                  }}
                />
              }
            />
          )}
          <span className="truncate">{item.name}</span>
          {dir ? (
            <small>{item.count}</small>
          ) : (
            item.metrics.inCycle && (
              <FontAwesomeIcon
                icon={faSyncAlt}
                aria-label="In circular dependency"
              />
            )
          )}
        </Button>
        {dir && item.path !== "." && (
          <IconButton
            className="tree-fold"
            aria-label={"Toggle graph cluster folding for " + item.path}
            aria-pressed={grouped}
            title={(grouped ? "Expand " : "Group ") + item.path + " on the map"}
            onClick={() => fold(item.path)}
          >
            <FontAwesomeIcon icon={grouped ? faExpandAlt : faCompressAlt} />
          </IconButton>
        )}
      </div>
    );
  },
);
