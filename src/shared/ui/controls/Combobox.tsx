import {
  useCallback,
  useMemo,
  useRef,
  useState,
  useId,
  type ReactNode,
  type AriaAttributes,
} from "react";
import { itemsFrom, move } from "./options";
import { Listbox } from "./Listbox";

export interface ComboProps extends AriaAttributes {
  id?: string;
  name?: string;
  className?: string;
  disabled?: boolean;
  value: string | number;
  children: ReactNode;
  onValueChange: (value: string) => void;
}

export function Combobox({
  id,
  name,
  className = "",
  disabled,
  value,
  children,
  onValueChange,
  ...aria
}: ComboProps) {
  const uid = useId(),
    popup = uid + "-list",
    anchor = useRef<HTMLButtonElement>(null);
  const items = useMemo(() => itemsFrom(children), [children]);
  const selected = items.findIndex((x) => x.value === String(value));
  const [cursor, setCursor] = useState<number | null>(null);
  const enabled = items.some((item) => !item.disabled);
  const open = cursor != null && !disabled && enabled;
  const start = selected < 0 || items[selected].disabled ? move(items, -1, 1) : selected;
  const index = cursor != null && items[cursor] && !items[cursor].disabled ? cursor : start;
  const typing = useRef({ text: "", at: 0 });
  const close = useCallback(() => {
    setCursor(null);
    typing.current.text = "";
  }, []);
  function choose(i: number) {
    if (!items[i] || items[i].disabled) return;
    anchor.current?.focus({ preventScroll: true });
    close();
    if (i !== selected) onValueChange(items[i].value);
  }
  return (
    <>
      <button
        {...aria}
        ref={anchor}
        id={id ?? uid}
        type="button"
        className={"ui-combo " + className}
        role="combobox"
        aria-controls={open ? popup : undefined}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-activedescendant={open ? popup + "-" + index : undefined}
        disabled={disabled || !enabled}
        data-selected={String(value)}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          if (open) close();
          else setCursor(start);
        }}
        onKeyDown={(e) => {
          if (e.metaKey || e.ctrlKey || e.nativeEvent.isComposing) return;
          if (e.key === "Tab") {
            close();
            return;
          }
          if (e.key === "Escape" && !open) return;
          const char = e.key.length === 1 && !e.altKey;
          if (!char && !["ArrowDown", "ArrowUp", "Home", "End", "Enter", "Escape"].includes(e.key))
            return;
          e.preventDefault();
          e.stopPropagation();
          switch (e.key) {
            case "Escape":
              close();
              break;
            case "Enter":
            case " ":
              if (open) choose(index);
              else setCursor(start);
              break;
            case "Home":
              setCursor(move(items, -1, 1));
              break;
            case "End":
              setCursor(move(items, 0, -1));
              break;
            case "ArrowDown":
            case "ArrowUp":
              setCursor(open ? move(items, index, e.key === "ArrowDown" ? 1 : -1) : start);
              break;
            default: {
              const now = Date.now(),
                letter = e.key.toLowerCase();
              const last = now - typing.current.at > 650 ? "" : typing.current.text;
              const text = last === letter ? letter : last + letter;
              typing.current = { text, at: now };
              const next = move(items, index, 1, text);
              if (items[next]?.label.toLowerCase().startsWith(text)) setCursor(next);
              else setCursor(move(items, index, 1, letter));
            }
          }
        }}
      >
        <span>{items[selected]?.label ?? "Choose an option"}</span>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path
            d="m3 6 5 5 5-5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {name && <input type="hidden" name={name} value={value} disabled={disabled} />}
      {open && (
        <Listbox
          anchor={anchor}
          id={popup}
          index={index}
          items={items}
          selected={selected}
          choose={choose}
          close={close}
        />
      )}
    </>
  );
}
