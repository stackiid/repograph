import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";
export type Branch = { id: string; name: string; children?: Branch[] };
export function Tree({
  label,
  items,
  select,
}: {
  label: string;
  items: Branch[];
  select: (id: string) => void;
}) {
  const [expanded, set] = useState<Set<string>>(new Set());
  const [current, focus] = useState(items[0]?.id);
  const [selected, choose] = useState("");
  function toggle(item: Branch) {
    if (!item.children) {
      choose(item.id);
      select(item.id);
      return;
    }
    const next = new Set(expanded);
    if (!next.delete(item.id)) next.add(item.id);
    set(next);
  }
  function render(items: Branch[]): React.ReactNode {
    return items.map((item) => {
      const open = expanded.has(item.id);
      return (
        <li
          key={item.id}
          role="treeitem"
          aria-label={item.name}
          aria-expanded={item.children ? open : undefined}
          aria-selected={item.id === selected}
          tabIndex={item.id === current ? 0 : -1}
          onFocus={(e) => {
            e.stopPropagation();
            focus(item.id);
          }}
          onClick={(e) => {
            e.stopPropagation();
            e.currentTarget.focus();
            toggle(item);
          }}
          onKeyDown={(e) => {
            const el = e.currentTarget;
            const nodes = Array.from(
              el.closest('[role="tree"]')!.querySelectorAll<HTMLElement>('[role="treeitem"]'),
            );
            const i = nodes.indexOf(el);
            e.stopPropagation();
            switch (e.key) {
              case "Home":
                nodes[0]?.focus();
                break;
              case "End":
                nodes[nodes.length - 1]?.focus();
                break;
              case "ArrowDown":
                nodes[i + 1]?.focus();
                break;
              case "ArrowUp":
                nodes[i - 1]?.focus();
                break;
              case "ArrowLeft":
                if (open) toggle(item);
                else el.parentElement?.closest<HTMLElement>('[role="treeitem"]')?.focus();
                break;
              case "ArrowRight":
                if (item.children) {
                  if (open) nodes[i + 1]?.focus();
                  else toggle(item);
                }
                break;
              case "Enter":
              case " ":
                toggle(item);
                break;
              default:
                return;
            }
            e.preventDefault();
          }}
        >
          <span>
            {item.children && (
              <FontAwesomeIcon
                icon={faChevronDown}
                rotation={open ? undefined : 270}
                style={{ marginRight: 8 }}
              />
            )}
            {item.name}
          </span>
          {item.children && open && <ul role="group">{render(item.children)}</ul>}
        </li>
      );
    });
  }
  return (
    <ul className="ui-tree" role="tree" aria-label={label}>
      {render(items)}
    </ul>
  );
}
