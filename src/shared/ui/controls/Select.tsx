import { Combobox, type ComboProps } from "./Combobox";
export { Choice } from "./options";
export function Select(props: ComboProps) {
  return <Combobox {...props} />;
}
