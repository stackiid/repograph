import { Children, isValidElement, type ReactNode } from "react";
export type Item = { value: string; label: string; disabled: boolean };
export type ChoiceProps = { value?: number | string; children: ReactNode; disabled?: boolean };
// Declarative options carry data only. A single listbox renders the expanded choices.
export function Choice(_props: ChoiceProps) {
  return null;
}
export function itemsFrom(children: ReactNode): Item[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<ChoiceProps>(child) || child.type !== Choice) return [];
    const { value, children: content, disabled } = child.props;
    const label = Children.toArray(content).join("");
    return [{ label, value: String(value ?? label), disabled: !!disabled }];
  });
}
export function move(items: Item[], from: number, step: 1 | -1, prefix = "") {
  for (let n = 1; n <= items.length; n++) {
    const i = (from + items.length + n * step) % items.length;
    if (!items[i].disabled && items[i].label.trimStart().toLowerCase().startsWith(prefix)) return i;
  }
  return from;
}
